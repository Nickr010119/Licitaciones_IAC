'use client';

import React from 'react';

interface IacLogoProps {
  className?: string;
}

export default function IacLogo({ className = 'h-10 w-auto' }: IacLogoProps) {
  return (
    <img
      src="/logo_iac.svg"
      alt="IAC - Ingeniería Asistida por Computador"
      className={className}
    />
  );
}
