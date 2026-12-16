import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import {
    hasSession,
    restoreSession
} from '../../api/auth.js';

export default function ProtectedRoute()
{
    const location = useLocation();
    const [status, setStatus] = useState(() =>
        hasSession() ? 'authenticated' : 'loading'
    );

    useEffect(() =>
    {
        let active = true;

        restoreSession()
            .then(user =>
            {
                if (active)
                {
                    setStatus(user ? 'authenticated' : 'anonymous');
                }
            })
            .catch(() =>
            {
                if (active)
                {
                    setStatus('error');
                }
            });

        return () =>
        {
            active = false;
        };
    }, []);

    if (status === 'loading')
    {
        return (
            <main className="flex min-h-screen items-center justify-center p-6">
                <p role="status">Checking your session…</p>
            </main>
        );
    }

    if (status === 'error')
    {
        return (
            <main className="flex min-h-screen items-center justify-center p-6">
                <p role="alert">
                    Unable to verify your session. Check your connection and reload.
                </p>
            </main>
        );
    }

    if (status === 'anonymous')
    {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname }}
            />
        );
    }

    return <Outlet />;
}