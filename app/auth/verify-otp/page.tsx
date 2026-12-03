"use client";

import { Button } from "@/components/ui";
import Image from "next/image";
import authSideImage from "@/public/auth-side-img.png";
import logo from "@/public/Toshcon.png";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(45);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    // Only accept numeric inputs
    const lastChar = value.slice(-1);
    if (lastChar && !/^\d+$/.test(lastChar)) return;

    const newOtp = [...otp];
    newOtp[index] = lastChar;
    setOtp(newOtp);

    // Auto advance to next input
    if (lastChar && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(pastedData)) return;

    const digits = pastedData.slice(0, 6).split("");
    const newOtp = [...otp];
    digits.forEach((digit, idx) => {
      newOtp[idx] = digit;
    });
    setOtp(newOtp);

    const nextIndex = Math.min(digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleResend = () => {
    if (timer === 0) {
      setTimer(45);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
  };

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
            Verify <br /> Identity 🛡️
          </h3>
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Protecting your account is our top priority. Please enter the
            one-time passcode (OTP) we sent to your registered address to proceed.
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
          <div className="space-y-5 w-full">
            <div>
              <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
                Enter OTP
              </h3>
              <p className="text-gray-600 text-sm md:text-base mt-2">
                We have sent a 6-digit verification code to your registered email address.
              </p>
            </div>

            {/* OTP 6-Digit Inputs */}
            <div className="flex justify-between gap-2 sm:gap-3 pt-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-lg border border-gray-300 focus:border-[#005289] focus:ring-2 focus:ring-[#005289]/20 outline-none transition text-gray-900 bg-white"
                />
              ))}
            </div>

            {/* Resend Timer */}
            <div className="flex items-center justify-between text-sm text-gray-600 pt-1">
              <span>Didn&apos;t receive code?</span>
              {timer > 0 ? (
                <span className="text-gray-500 font-medium">
                  Resend in <span className="text-[#005289] font-semibold">{timer}s</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[#005289] font-semibold hover:underline cursor-pointer"
                >
                  Resend OTP
                </button>
              )}
            </div>

            {/* Submit Action */}
            <Button size="lg" className="w-full h-10 cursor-pointer mt-2">
              Verify Code
            </Button>

            {/* Back link */}
            <p className="text-gray-700 text-sm text-center pt-2">
              Want to use another email?{" "}
              <Link
                href="/auth/forgot-password"
                className="font-semibold text-black underline cursor-pointer hover:text-gray-900"
              >
                Change Email
              </Link>
            </p>

            <p className="text-gray-500 text-xs text-center">
              <Link
                href="/auth/login"
                className="hover:underline hover:text-gray-700"
              >
                ← Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
