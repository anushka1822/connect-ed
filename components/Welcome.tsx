"use client";

import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function Welcome() {
    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-background">
            {/* Premium Mesh Gradient Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse [animation-delay:2s]"></div>
                <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-blue-400/10 blur-[120px] animate-pulse [animation-delay:4s]"></div>
            </div>

            <div className="relative z-10 max-w-2xl w-full px-6 text-center">
                <div className="inline-flex items-center justify-center p-3 mb-8 rounded-2xl bg-primary/10 border border-primary/20 shadow-2xl backdrop-blur-md transform hover:scale-105 transition-transform duration-500">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-12 h-12 text-primary"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
                        />
                    </svg>
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
                    Connect-ed
                </h1>

                <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-lg mx-auto leading-relaxed">
                    The ultimate real-time messaging experience. <br className="hidden md:block" />
                    Connect with your friends and colleagues instantly.
                </p>

                <div className="flex flex-col items-center gap-6">
                    <SignInButton mode="modal">
                        <Button className="group relative w-full md:w-64 h-14 text-lg font-semibold rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all duration-300 overflow-hidden">
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                Get Started
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                </svg>
                            </span>
                        </Button>
                    </SignInButton>

                    <p className="text-sm text-muted-foreground/60 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Secure authentication via Clerk
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-8 mt-24 border-t border-border/50 pt-12">
                    <div className="space-y-1">
                        <p className="text-2xl font-bold tracking-tighter">100%</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Real-time</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold tracking-tighter">Fast</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Performance</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-bold tracking-tighter">Secure</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Encrypted</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
