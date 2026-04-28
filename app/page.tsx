import Input from "@components/input"

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md space-y-8">
        <div className="space-y-3">
          <Input
            label="Input Text Label"
            placeholder="Type Here"
          />
        </div>
<<<<<<< HEAD
=======
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <Button variant={ButtonVariants.Primary}>Primary button</Button>
          
        </div>
            <Button variant={ButtonVariants.Secondary}  >Secondary Button</Button>
           <Button variant={ButtonVariants.Tertiary} >Tertiary Button</Button>
            <Button variant={ButtonVariants.Accept} > <Check/> </Button>
            <Button variant={ButtonVariants.Reject} > <Close/> </Button>
            <Button variant={ButtonVariants.Trash} > <Trash/> </Button>
>>>>>>> main

        <div className="space-y-3">
          <Input
            label="Input Text Label"
            placeholder="Typing |"
            error={true}
            errorMessage="Error message informing me of a problemss"
          />
        </div>
          
      </main>
    </div>
  );
}