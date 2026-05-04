import Checkbox from "@components/checkboxs";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md space-y-8">
        <div className="space-y-3">

   <Checkbox label ="Terms and Conditions" />
          </div>
      </main>
    </div>
  );
}