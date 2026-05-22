import { TorreChat } from "@/components/TorreChat";

export default function TorrePage() {
  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)]">
      <header className="bg-blue-700 text-white px-4 pt-12 pb-4 flex-shrink-0">
        <h1 className="text-xl font-bold">Torre de Controle</h1>
        <p className="text-blue-200 text-sm mt-1">Comunicação direta com a operação</p>
      </header>
      <div className="flex-1 overflow-hidden bg-gray-50">
        <TorreChat />
      </div>
    </div>
  );
}
