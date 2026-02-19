import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    const location = useLocation();

    return (
        <div className="min-h-screen relative bg-background text-textPrimary overflow-x-hidden font-sans">

            {/* Liquid Background Blobs */}
            <div className="fixed inset-0 pointer-events-none">
                {/* Blue Blob */}
                <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-blue-600/20 mix-blend-screen filter blur-[100px] opacity-40 animate-blob" />

                {/* Purple Blob */}
                <div className="absolute top-[-10%] right-[-10%] w-[50rem] h-[50rem] bg-purple-600/20 mix-blend-screen filter blur-[100px] opacity-40 animate-blob animation-delay-2000" />

                {/* Pink Blob */}
                <div className="absolute bottom-[-20%] left-[20%] w-[50rem] h-[50rem] bg-pink-600/20 mix-blend-screen filter blur-[100px] opacity-40 animate-blob animation-delay-4000" />
            </div>

            <Navbar />

            {/* Content Container */}
            <div className="pt-24 pb-8 px-6 max-w-7xl mx-auto relative z-10">
                <main className="page-enter">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
