import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "../../firebase/firebase";
import Logo from "../layout/Logo";

interface ForgotPasswordProps {
  onBack: () => void;
}

export default function ForgotPassword({
  onBack,
}: ForgotPasswordProps) {
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const handleResetPassword = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Ingresa tu correo electrónico.");
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

     setSuccess(
  "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña en unos minutos. Revisa también la carpeta de spam."
);
    } catch (err: any) {
      switch (err.code) {
        case "auth/user-not-found":
          setError("No existe una cuenta con ese correo.");
          break;

        case "auth/invalid-email":
          setError("Correo electrónico inválido.");
          break;

        default:
          console.error(err);
          setError(
            "No fue posible enviar el correo de recuperación."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#121212] text-white p-6">

      <div className="w-full max-w-md bg-[#181818] border border-gray-800 rounded-3xl p-8">

        <div className="flex flex-col items-center mb-8">

          <Logo
            className="w-16 h-20"
            isDarkBackground
          />

          <h2 className="text-3xl font-bold mt-5">
            Recuperar contraseña
          </h2>

          <p className="text-gray-400 text-center mt-2">
            Escribe el correo con el que te registraste y te enviaremos un enlace para restablecer tu contraseña.
          </p>

        </div>

        <form
          onSubmit={handleResetPassword}
          className="space-y-5"
        >

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            className="w-full rounded-xl bg-black/40 border border-gray-700 px-4 py-3"
          />

          {error && (
            <div className="text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          {success && (
            <div className="text-green-400 text-sm text-center">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bamboo hover:bg-secundario rounded-xl py-3 font-bold"
          >
            {loading
              ? "Enviando..."
              : "Enviar correo"}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full flex items-center justify-center gap-2 text-dorado"
          >
            <ArrowLeft size={16} />
            Volver al Login
          </button>

        </form>

      </div>

    </div>
  );
}