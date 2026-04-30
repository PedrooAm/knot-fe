"use client"

import Image from "next/image";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Close from "@icons/Close";
import Check from "@icons/Check";
import Trash from "@icons/Trash";
import Dropzone from "@components/dropzone";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans ">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white sm:items-start">
      
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Knot
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
       
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <Button variant={ButtonVariants.Primary}>Primary button</Button>
          
        </div>
            <Button variant={ButtonVariants.Secondary}  >Secondary Button</Button>
           <Button variant={ButtonVariants.Tertiary} >Tertiary Button</Button>
            <Button variant={ButtonVariants.Accept}  > <Check/> </Button>
            <Button variant={ButtonVariants.Reject} > <Close/> </Button>
            <Button variant={ButtonVariants.Trash} > <Trash/> </Button>

            <Button variant={ButtonVariants.Secondary} disabled>Disabled Button</Button>

            <Dropzone onFileDrop={(files) =>{console.log("files dropped",files);
              
            }}/>
      </main>
    </div>
  );
}