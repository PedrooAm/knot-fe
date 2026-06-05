import Event from "./event/page"; 

export default function Page() {
  return (
    <div className="min-h-screen bg-offwhite">
      <main className="py-10">
        <div className="mx-auto max-w-3xl px-6 mb-2">
        </div>
        <Event />
      </main>
    </div>
  );
}