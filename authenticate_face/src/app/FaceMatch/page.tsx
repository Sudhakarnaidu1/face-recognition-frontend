import { AuthFormTwo } from "./authformtwo";

export default function Page() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">Face Match Authentication</h1>
      <AuthFormTwo />
    </div>
  );
}