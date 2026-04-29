"use client";

import Image from "next/image";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Logo from "@icons/Logo";
import { useRouter } from "next/navigation";
import  React, { useState } from "react";
import { login } from "@services/authService";
import Input from "@components/input/Input";

export default function Login() {
    const router = useRouter();
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e: React.ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const data = await login(formData);
            localStorage.setItem("token", data.token);
            router.push("/app/user/page"); 
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Invalid credentials");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-full overflow-hidden bg-white font-sans lg:grid lg:grid-cols-2">
            
            <div className="flex h-full w-full items-center justify-center px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10 lg:py-6 xl:px-12">
                <div className="w-full max-w-sm -mt-10">
                    <div className="mb-4 flex justify-center">
                        <div className="w-fit">
                            <Logo />
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg">
                            {error}
                        </div>
                    )}
                
                    <form className="space-y-3" onSubmit={handleSubmit}>
                        <div className="space-y-1">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <Input
                                type="email"
                                id="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none text-black"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <Input
                                type="password"
                                id="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none text-black"
                                placeholder="********"
                            />
                        </div>

                        <Button 
                            variant={ButtonVariants.Primary} 
                            type="submit" 
                            className="w-full rounded-xl py-2.5 text-base font-bold"
                            disabled={isLoading}
                        >
                            {isLoading ? "Signing In..." : "Sign In"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <p className="text-slate-600">
                            Don&apos;t have an account?{" "}
                            <a href="/register" className="font-semibold text-primary hover:underline">Sign Up</a>
                        </p>
                        <a href="#" className="mt-2 inline-block font-semibold text-primary hover:underline">
                            Recover password?
                        </a>
                    </div>
                </div>
            </div>
            <div className="relative hidden bg-primary lg:block lg:h-screen">
                <Image
                    src="/bc.jpg"
                    alt="Background"
                    fill
                    className="object-cover object-center lg:rotate-180"
                    priority
                    quality={90}
                />
            </div>
        </div>
    );
}