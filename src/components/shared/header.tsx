import React, {Suspense} from 'react';
import {AuthButton} from "@/src/components/auth-button";
import NextImage from "next/image";
const Header = () => {
  return (
      <div component-name="Header" className={"flex justify-between px-6 py-4"}>
        <NextImage src={"/assets/logo.png"} alt={"logo"} width={40} height={40} className={"w-auto h-auto"}/>
        <Suspense fallback={"loading"}>
          <AuthButton/>
        </Suspense>
      </div>
  );
};

export default Header;