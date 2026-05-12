import Event from "@/src/event/Event"; // O componente do formulário que estivemos a fazer

export default function Page() {
  return (
    <div className="min-h-screen bg-offwhite">
      {/* 2. O conteúdo da página */}
      <main className="py-10">
        <div className="mx-auto max-w-3xl px-6 mb-4">
        </div>
        <Event />
      </main>
    </div>
  );
}