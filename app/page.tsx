import Input from "@/src/components/input/input";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md">
        <Input
          label="Click me state"
          placeholder="Click here to see blue focus"
        />
      </main>
    </div>
  );
}