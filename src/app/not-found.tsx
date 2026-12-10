import Link from "next/link";

export default function BalamNotFound() {
  return (
    <main
      id="contenido-balam"
      style={{ padding: "100px 24px", maxWidth: 900, margin: "auto" }}
    >
      <h1>Este servicio no está disponible.</h1>
      <p style={{ marginTop: 24 }}>
        Puedes consultar las categorías de nuestra carta de belleza.
      </p>
      <Link
        href="/servicios"
        style={{
          display: "inline-flex",
          padding: "16px 0",
          textDecoration: "underline",
        }}
      >
        Ver los servicios de BALAM
      </Link>
    </main>
  );
}
