"use client";

import { QRCodeSVG } from "qrcode.react";

export function BranchQr({ value }: { value: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm">
      <QRCodeSVG value={value} size={168} level="M" bgColor="#ffffff" fgColor="#1A1614" />
    </div>
  );
}
