"use client";

import Image from "next/image";

/** Animated LAAM logo backdrop for the login / register pages. */
export function AuthLogoScene() {
  return (
    <div aria-hidden className="auth-logo-scene">
      <div className="auth-logo-stage">
        <span className="auth-logo-halo" />
        <span className="auth-logo-ring auth-logo-ring--outer" />
        <span className="auth-logo-ring auth-logo-ring--dashed" />
        <div className="auth-logo-medallion">
          <Image
            src="/brand/logo/laam-logo.jpg"
            alt=""
            width={720}
            height={720}
            priority
            className="auth-logo-image"
          />
          <span className="auth-logo-sheen" />
        </div>
        <span className="auth-logo-spark auth-logo-spark--a" />
        <span className="auth-logo-spark auth-logo-spark--b" />
        <span className="auth-logo-spark auth-logo-spark--c" />
      </div>
    </div>
  );
}
