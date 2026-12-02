import { Button, Input, Label } from "@/components/ui";
import Image from "next/image";
import authSideImage from "@/public/auth-side-img.png";
import logo from "@/public/Toshcon.png";
import Link from "next/link";

export default function Page() {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 bg-white">
      {/* Left Branding Side */}
      <div className="relative hidden md:flex md:col-span-7 w-full bg-linear-to-tr from-[#003154] to-[#005289] overflow-hidden isolate flex-col justify-center px-6 sm:px-8 md:px-12 lg:px-16 py-12">
        <Image
          className="z-0 absolute inset-0 w-full h-full max-w-full max-h-full object-cover object-bottom opacity-60 pointer-events-none select-none"
          src={authSideImage} sizes="(min-width: 768px) 58vw, 100vw"
          alt=""
        />
        <div className="relative z-10 max-w-md w-full mx-auto flex flex-col space-y-6 text-white">
          <p className="text-7xl md:text-8xl font-bold leading-none select-none">
            *
          </p>
          <h3 className="font-semibold text-4xl md:text-5xl leading-tight">
            Hello <br /> SaleSkip🤚🏻
          </h3>
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Vel ipsa
            hic perspiciatis quas ullam quibusdam ab exercitationem temporibus
            voluptates. Cum ex similique autem sint quibusdam harum architecto
            saepe tempore a.
          </p>
        </div>
      </div>

      {/* Right Form Side */}
      <div className="col-span-12 md:col-span-5 w-full flex flex-col justify-center px-6 sm:px-8 md:px-12 lg:px-16 py-12 bg-white">
        <div className="max-w-md w-full mx-auto flex flex-col">
          <div className="mb-10">
            <Image
              src={logo} sizes="200px"
              className="h-10 md:h-12 w-auto object-contain"
              alt="Toshcon"
            />
          </div>
          <div className="space-y-4 w-full">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
              Welcome Back!
            </h3>
            <p className="text-gray-600 text-sm md:text-base">
              Lorem ipsum dolor sit amet consectetur adipisicing elit.
              Reiciendis deserunt quisquam qui?
            </p>
            <div className="space-y-1.5 pt-2">
              <Label>Email</Label>
              <Input className="h-10" placeholder="mail@gmail.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Password</Label>
              <Input
                className="h-10"
                type="password"
                placeholder="toshcon@1234"
              />
            </div>
            <Button size="lg" className="w-full h-10 cursor-pointer">
              Login Now
            </Button>
            <p className="text-gray-700 text-sm text-center pt-1">
              Forgot password?{" "}
              <Link
                href="/auth/forgot-password"
                className="font-semibold text-black underline cursor-pointer hover:text-gray-900"
              >
                Click here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
