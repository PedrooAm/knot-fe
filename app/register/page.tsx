
import Image from "next/image";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Logo from "@icons/Logo";

export default function Register() {
    return (
        <div className="flex h-screen w-full font-sans">
            <div className="flex w-full flex-col items-center justify-center bg-white px-8 lg:w-1/2">
                <div className="w-full max-w-md space-y-8">
                    <div className="flex items-center gap-2 text-3xl font-bold text-slate-800">
                        <Logo />
                    </div>
                    
                   
                    <form className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                            <input
                                type="text"
                                id="name"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                                placeholder="your name"
                            />
                        </div>
                           <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                id="email"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <input
                                type="password"
                                id="password"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                                placeholder="********"
                            />
                        </div>

                        <Button 
                            variant={ButtonVariants.Primary} 
                            type="submit" 
                            className="w-full py-3 text-base font-bold rounded-xl"
                        >
                            Sign up
                        </Button>
                    </form>

                    <div className="text-center text-sm">
                        <p className="text-slate-600">
                            Already have an account?{" "}
                            <a href="#" className="font-semibold text-blue-500 hover:underline">Sign In</a>
                        </p>
                    </div>
                </div>
            </div>
            
            <div className="hidden lg:flex lg:w-1/2 h-screen items-center justify-center bg-[#0f4fc4] overflow-hidden relative">
                <Image
                    src="/bc.jpg"
                    alt="Background"
                    fill
                    className="object-cover transform rotate-180"
                    priority
                    quality={90}
                />
            </div>
        </div>
    );
}