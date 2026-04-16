import Image from "next/image";
import Button from "@/src/components/buttons";
import Logo from "@icons/Logo";
import { ButtonVariants } from "@/src/types/components/button";

export default function Login() {
  return (
    <div className="flex min-h-screen w-full  font-sans">
      <div className="flex w-full min-h-screen flex-col items-center justify-center bg-white px-8 lg:w-1/2">
        <div className="w-full max-w-md space-y-8">
        <div className=" flex items-center justify-center">
            <Logo />  
        </div>
          <form className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                id="name"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                placeholder="Enter your name"
              />
            </div>

              <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                id="email"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                placeholder="Enter your email"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                id="password"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
                placeholder="********"
              />
            </div>

            <Button variant={ButtonVariants.primary} type="submit" className="w-full rounded-xl">
              Sign up
            </Button>
          </form>

          <div className="text-center text-sm">
            <p className="text-slate-600">
              Already have an account?{" "}
              <a href="#" className="font-semibold text-blue-500 hover:underline">
                Sign In
              </a>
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