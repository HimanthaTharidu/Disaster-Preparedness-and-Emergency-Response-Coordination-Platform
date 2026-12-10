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

const baseUrl = (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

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
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);

    try
    {
        const response = await fetch(`${baseUrl}${path}`, {
            method,
            credentials: 'include',
            ...(body === undefined
                ? {}
                : {
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                }),
            signal: controller.signal
        });

        if (!response.ok)
        {
            if (response.status === 401 || response.status === 403)
            {
                throw new AuthError('invalid');
            }

            if (response.status === 409)
            {
                throw new AuthError('duplicate');
            }

            if (response.status === 400 || response.status === 422)
            {
                throw new AuthError('validation');
            }

            throw new AuthError('server');
        }

        return response;
    }
    catch (error)
    {
        if (error instanceof AuthError)
        {
            throw error;
        }

        if (error instanceof DOMException && error.name === 'AbortError')
        {
            throw new AuthError('timeout');
        }

        throw new AuthError('network');
    }
    finally
    {
        window.clearTimeout(timer);
    }
}

async function readUser(response)
{
    const data = await response.json();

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

    const response = await send('/auth/login', {
        body: {
            email: input.identifier.trim(),
            password: input.password
        }
    });

    return setSession(await readUser(response));
}

export async function register(input)
{
    if (previewMode)
    {
        return 'preview';
    }

    const phoneNumber = input.phone?.trim();
    const response = await send('/auth/register', {
        body: {
            name: input.full_name.trim(),
            email: input.email.trim(),
            password: input.password,
            ...(phoneNumber ? { phoneNumber } : {})
        }
    });

    return setSession(await readUser(response));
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

export async function fetchAuthenticated(path, options = {})
{
    if (!session)
    {
        throw new AuthError('invalid');
    }

    const request = () => fetch(`${baseUrl}${path}`, {
        ...options,
        credentials: 'include'
    });

    let response = await request();

    if (response.status !== 401)
    {
        return response;
    }

    await refreshSession();
    response = await request();

    if (response.status === 401)
    {
        clearSession();
        throw new AuthError('invalid');
    }

    return response;
}
