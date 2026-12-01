import { Button, Input, Label } from "@/components/ui";
import Image from "next/image";
import authSideImage from "@/public/auth-side-img.png";
import logo from "@/public/Toshcon.png";
import Link from "next/link";

export default function ForgotPasswordPage() {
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
            Forgot <br /> Password? 🔐
          </h3>
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Don&apos;t worry, it happens to the best of us. Enter your email and
            we&apos;ll help you recover access to your account quickly and safely.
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
              Recover Password
            </h3>
            <p className="text-gray-600 text-sm md:text-base">
              Enter your registered email address and we&apos;ll send you a 6-digit verification code.
            </p>
            <div className="space-y-1.5 pt-2">
              <Label>Email</Label>
              <Input className="h-10" type="email" placeholder="mail@gmail.com" />
            </div>
            <Link href="/auth/verify-otp" className="block w-full pt-1">
              <Button size="lg" className="w-full h-10 cursor-pointer">
                Send OTP
              </Button>
            </Link>
            <p className="text-gray-700 text-sm text-center pt-1">
              Remember your password?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-black underline cursor-pointer hover:text-gray-900"
              >
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
