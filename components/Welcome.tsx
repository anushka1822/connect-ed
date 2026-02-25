"use client";

import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function Welcome() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-white p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-blue-100">
                <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3 shadow-lg">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="white"
                        className="w-12 h-12"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
                        />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Connect-ed</h1>
                <p className="text-gray-500 mb-8">
                    The ultimate real-time messaging experience. Connect with your friends and colleagues instantly.
                </p>
                <div className="space-y-4">
                    <SignInButton mode="modal">
                        <Button className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 transition-all font-semibold rounded-xl">
                            Get Started
                        </Button>
                    </SignInButton>
                    <p className="text-xs text-gray-400">
                        Secure authentication powered by Clerk
                    </p>
                </div>
            </div>

            <div className="mt-12 flex gap-8 text-gray-400">
                <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-gray-300">100%</span>
                    <span className="text-xs uppercase tracking-widest font-semibold">Real-time</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-gray-300">Fast</span>
                    <span className="text-xs uppercase tracking-widest font-semibold">Performance</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-gray-300">Secure</span>
                    <span className="text-xs uppercase tracking-widest font-semibold">Encrypted</span>
                </div>
            </div>
        </div>
    );
}
