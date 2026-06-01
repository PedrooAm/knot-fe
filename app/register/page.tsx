"use client";

import { useState } from "react"; 
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Logo from "@icons/Logo";
import Input from "@components/input";
import { register } from "@api/authService";

export default function Register() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (password: string) => {
        const regex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        return regex.test(password);
    };

    const handleSubmit = async (e: React.ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const userData = Object.fromEntries(formData);
        const password = userData.password as string;

        if (userData.password !== userData.confirmPassword) {
            setError("Passwords do not match.");
            setIsLoading(false);
            return;
        }

        if (!validatePassword(password)) {
            setError("Password must be at least 8 characters, include one uppercase letter and one number.");
            setIsLoading(false);
            return;
        }

        try {
            await register(userData);
            router.push("/login?registered=true");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        
        <div className="min-h-screen w-full bg-white font-sans text-black lg:grid lg:grid-cols-2">
            
            <div className="flex w-full flex-col items-center justify-center px-4 py-8 sm:px-10 lg:px-16">
                
                <div className="w-full max-w-sm -mt-8">
                    
                    <div className="mb-3 flex justify-center">
                        <div className="w-fit">
                          <div><Logo />
                          <Button 
                            variant={ButtonVariants.Primary} 
                            type="submit" 
                            className="mt-2 w-full rounded-lg py-2 text-sm font-bold shadow-md"
                            disabled={isLoading}
                        >
                            {isLoading ? "Creating Account..." : "Sign up"}
                        </Button>
                            </div>  
                            

                        </div>
                        
                    </div>

                    {error && (
                        <div className="mb-3 p-2 text-[10px] text-red-600 bg-red-50 border border-red-200 rounded-md">
                            {error}
                        </div>
                    )}
                    
                    <form className="space-y-2" onSubmit={handleSubmit}>
                        <Input
                            label="Name"
                            name="name" 
                            type="text"
                            id="name"
                            required
                            placeholder="your name"
                        />

                        <Input
                            label="Email"
                            name="email" 
                            type="email"
                            id="email"
                            required
                            placeholder="you@example.com"
                        />

                        <Input
                            label="Password"
                            name="password"
                            type="password"
                            id="password"
                            required
                            placeholder="Min 8 chars, 1 uppercase, 1 number"
                        />

                        <Input
                            label="Confirm Password"
                            name="confirmPassword"
                            type="password"
                            id="confirmPassword"
                            required
                            placeholder="confirm your password"
                        />

                        <Button 
                            variant={ButtonVariants.Primary} 
                            type="submit" 
                            className="mt-2 w-full rounded-lg py-2 text-sm font-bold shadow-md"
                            disabled={isLoading}
                        >
                            {isLoading ? "Creating Account..." : "Sign up"}
                        </Button>
                    </form>

                    <div className="mt-4 text-center text-sm">
                        <p className="text-slate-500">
                            Already have an account?{" "}
                            <a href="/login" className="font-bold text-[#FFC0CB] hover:underline">Sign In</a>
                        </p>
                    </div>
                </div>
            </div>

            <div className="relative hidden lg:block h-screen w-full bg-primary sticky top-0">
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