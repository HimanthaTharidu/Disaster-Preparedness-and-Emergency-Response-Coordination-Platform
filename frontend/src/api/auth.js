import axios from 'axios';
import api from './axiosInstance.js';

export class AuthError extends Error
{
    constructor(code)
    {
        const messages = {
            invalid: 'Your session has expired. Please sign in again.',
            duplicate: 'An account with those details already exists.',
            network: 'Unable to connect. Please check your connection and try again.',
            server: 'The request could not be completed. Please try again.',
            timeout: 'The request timed out. Please try again.',
            validation: 'Please check your details and try again.'
        };

        super(messages[code] || code);
        this.code = code;
        this.name = 'AuthError';
    }
}

export const previewMode = import.meta.env.VITE_AUTH_MODE !== 'api';

try
{
    window.localStorage.removeItem('dpercp.auth.session');
}
catch (error)
{
    if (!(error instanceof DOMException))
    {
        throw error;
    }
}

let session = null;
let refreshPromise = null;
let restorePromise = null;

function setSession(user)
{
    if (!user || typeof user !== 'object')
    {
        throw new AuthError('server');
    }

    session = { user };
    return session;
}

export function hasSession()
{
    return Boolean(session);
}

export function getCurrentUser()
{
    return session?.user || null;
}

export function clearSession()
{
    session = null;
}

async function send(path, { method = 'POST', body } = {})
{
    try
    {
        const response = await api.request({
            url: path,
            method,
            data: body
        });

        return response.data;
    }
    catch (error)
    {
        if (axios.isAxiosError(error))
        {
            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
            {
                throw new AuthError('timeout');
            }

            if (!error.response)
            {
                throw new AuthError('network');
            }

            if ([401, 403].includes(error.response.status))
            {
                throw new AuthError('invalid');
            }

            if (error.response.status === 409)
            {
                throw new AuthError('duplicate');
            }

            if ([400, 422].includes(error.response.status))
            {
                throw new AuthError('validation');
            }

            throw new AuthError('server');
        }

        throw error;
    }
}

function readUser(data)
{
    if (!data || !data.user || typeof data.user !== 'object')
    {
        throw new AuthError('server');
    }

    return data.user;
}

export async function signIn(input)
{
    if (previewMode)
    {
        return setSession({
            id: 'preview-user',
            name: 'Preview User',
            email: input.identifier.trim(),
            role: 'admin'
        });
    }

    const data = await send('/auth/login', {
        body: {
            email: input.identifier.trim(),
            password: input.password
        }
    });

    return setSession(readUser(data));
}

export async function register(input)
{
    if (previewMode)
    {
        return 'preview';
    }

    const phoneNumber = input.phone?.trim();
    const data = await send('/auth/register', {
        body: {
            name: input.full_name.trim(),
            email: input.email.trim(),
            password: input.password,
            ...(phoneNumber ? { phoneNumber } : {})
        }
    });

    return setSession(readUser(data));
}

export async function logout()
{
    if (previewMode)
    {
        clearSession();
        return;
    }

    try
    {
        await send('/auth/logout');
        clearSession();
    }
    catch (error)
    {
        if (error instanceof AuthError && error.code === 'invalid')
        {
            clearSession();
            return;
        }

        throw error;
    }
}

export async function refreshSession()
{
    if (previewMode)
    {
        throw new AuthError('invalid');
    }

    if (!refreshPromise)
    {
        refreshPromise = send('/auth/refresh')
            .then(readUser)
            .then(setSession)
            .catch(error =>
            {
                if (error instanceof AuthError && error.code === 'invalid')
                {
                    clearSession();
                }

                throw error;
            })
            .finally(() =>
            {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

export async function restoreSession()
{
    if (session || previewMode)
    {
        return session;
    }

    if (!restorePromise)
    {
        restorePromise = send('/auth/me', { method: 'GET' })
            .then(readUser)
            .then(setSession)
            .catch(async error =>
            {
                if (!(error instanceof AuthError) || error.code !== 'invalid')
                {
                    throw error;
                }

                try
                {
                    await refreshSession();
                    return session;
                }
                catch (refreshError)
                {
                    if (
                        refreshError instanceof AuthError &&
                        refreshError.code === 'invalid'
                    )
                    {
                        return null;
                    }

                    throw refreshError;
                }
            })
            .finally(() =>
            {
                restorePromise = null;
            });
    }

    return restorePromise;
}

export async function requestAuthenticated(path, options = {})
{
    if (!session)
    {
        throw new AuthError('invalid');
    }

    const request = () => api.request({
        ...options,
        url: path,
        withCredentials: true
    });

    try
    {
        return await request();
    }
    catch (error)
    {
        if (!axios.isAxiosError(error) || error.response?.status !== 401)
        {
            throw error;
        }
    }

    await refreshSession();

    try
    {
        return await request();
    }
    catch (error)
    {
        if (axios.isAxiosError(error) && error.response?.status === 401)
        {
            clearSession();
            throw new AuthError('invalid');
        }

        throw error;
    }
}
