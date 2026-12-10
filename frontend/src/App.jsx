
import { useState } from "react";
import AuthModal from "./components/AuthModal";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const [modalAbierto, setModalAbierto] = useState(true);
  const { user, signOut } = useAuth();

  async function cerrarSesion() {
    await signOut();
    setModalAbierto(true);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        background: "linear-gradient(135deg, #fff1f7, #f1eaff, #eaf6ff)",
        padding: "20px",
        color: "#75618f",
        textAlign: "center"
      }}
    >
      <h1 style={{ fontSize: "2.2rem", marginBottom: "10px" }}>
        Aquí Nomás
      </h1>

      {user ? (
        <div
          style={{
            background: "#ffffff",
            padding: "30px",
            borderRadius: "20px",
            boxShadow: "0 8px 25px #c9b9df55",
            maxWidth: "400px",
            width: "100%"
          }}
        >
          <h2>¡Bienvenido!</h2>

          <p>
            Has iniciado sesión correctamente.
          </p>

          <button
            onClick={cerrarSesion}
            style={{
              background: "linear-gradient(110deg, #b99be8, #a9c8ed)",
              color: "white",
              border: "none",
              padding: "12px 25px",
              borderRadius: "12px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "15px"
            }}
          >
            Cerrar sesión
          </button>
        </div>
      ) : (
        <p>Registro e inicio de sesión de usuarios</p>
      )}

      <AuthModal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        tabInit="register"
      />
    </main>
  );
}
