"use client";

import Image from "next/image";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Logo from "@icons/Logo";
import { register } from "@services/authService";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Input from "@components/input";

export default function Register() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const userData = Object.fromEntries(formData);

        if (userData.password !== userData.confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        try {
            await register(userData);
            router.push("/login?registered=true");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen w-full overflow-hidden bg-white font-sans text-black lg:grid lg:grid-cols-2">
            <div className="flex h-full w-full flex-col items-center justify-center pb-12 overflow-hidden px-4 sm:px-10 lg:px-16">
                <div className="w-full max-w-sm">
                    <div className="mb-4 flex justify-center">
                        <div className="w-fit">
                            <Logo />
                        </div>
                    </div>

                    {error && (
                        <div className="mb-2 p-2 text-[10px] text-red-500 bg-red-50 border border-red-200 rounded-md">
                            {error}
                        </div>
                    )}
                    
                    <form className="space-y-2" onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-0.5">
                            <label htmlFor="name" className="text-[11px] font-semibold text-gray-600">Name</label>
                            <Input
                                name="name" 
                                type="text"
                                id="name"
                                required
                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-primary focus:ring-1 focus:ring-blue-500/20 outline-none"
                                placeholder="your name"
                            />
                        </div>

                        <div className="flex flex-col gap-0.5">
                            <label htmlFor="email" className="text-[11px] font-semibold text-gray-600">Email</label>
                            <Input
                                name="email" 
                                type="email"
                                id="email"
                                required
                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-primary focus:ring-1 focus:ring-blue-500/20 outline-none"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div className="flex flex-col gap-0.5">
                            <label htmlFor="password" className="text-[11px] font-semibold text-gray-600">Password</label>
                            <Input
                                name="password"
                                type="password"
                                id="password"
                                required
                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-primary focus:ring-1 focus:ring-blue-500/20 outline-none"
                                placeholder="********"
                            />
                        </div>

                        <div className="flex flex-col gap-0.5">
                            <label htmlFor="confirmPassword" className="text-[11px] font-semibold text-gray-600">Confirm Password</label>
                            <Input
                                name="confirmPassword"
                                type="password"
                                id="confirmPassword"
                                required
                                className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm shadow-sm focus:border-primary focus:ring-1 focus:ring-blue-500/20 outline-none"
                                placeholder="********"
                            />
                        </div>

                        <Button 
                            variant={ButtonVariants.Primary} 
                            type="submit" 
                            className="mt-2 w-full rounded-lg py-2.5 text-sm font-bold shadow-md active:scale-[0.98] transition-transform"
                            disabled={isLoading}
                        >
                            {isLoading ? "Creating Account..." : "Sign up"}
                        </Button>
                    </form>

                    <div className="mt-2 text-center text-[11px]">
                        <p className="text-slate-500">
                            Already have an account?{" "}
                            <a href="/login" className="font-bold text-primary hover:underline">Sign In</a>
                        </p>
                    </div>
                </div>
            </div>

            <div className="relative hidden lg:block h-full w-full bg-primary">
                <Image
                    src="/bc.jpg"
                    alt="Background"
                    fill
                    className="object-cover object-center lg:rotate-180"
                    priority
                    quality={100}
                />
            </div>
        </div>
    );
}