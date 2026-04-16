import Image from "next/image";
import Button from "@/src/components/buttons";
import { ButtonVariants } from "@/src/types/components/button";

export default function Login() {
    return (
        <div className="flex h-screen w-full font-sans">
          
            <div className="flex w-full flex-col items-center justify-center bg-white px-8 lg:w-1/2">
                <div className="w-full max-w-md space-y-8">
                    <div className="flex items-center gap-2 text-3xl font-bold text-slate-800">
                        <Image 
                            className="dark:invert" 
                            src="/next.svg" 
                            alt="Next.js logo"
                            width={100}
                            height={20}
                            priority
                        />
                        <span>Knot</span>
                    </div>

                    <form className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                id="email"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                                placeholder="you@example.com"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                            <input
                                type="password"
                                id="password"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                                placeholder="********"
                            />
                        </div>

                        <Button variant={ButtonVariants.primary} type="submit" className="w-full py-2.5">
                            Sign In
                        </Button>
                    </form>

                    <div className="text-center text-sm">
                        <p className="text-slate-600">
                            Don't have an account?{" "}
                            <a href="#" className="font-semibold text-blue-500 hover:underline">Sign Up</a>
                        </p>
                        <a href="#" className="mt-2 inline-block font-semibold text-blue-500 hover:underline">
                            Recover password?
                        </a>
                    </div>
                </div>
            </div>

            <div className="relative hidden w-1/2 overflow-hidden lg:block">
               
                <LoginBck className="h-full w-full object-cover" />
                
            </div>
       </div>
    );
}