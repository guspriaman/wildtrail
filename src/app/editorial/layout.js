import Footer from "@/src/components/footer/Footer";
import Header from "@/src/components/header/Header";

export const metadata = {
  title: "Editorial — Frontend",
};

export default function EditorialLayout({ children }) {
  return (
    <div
      style={{
        fontFamily: "Open Sans, sans-serif",
        background: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <Header />

      <main
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "30px 20px",
        }}
      >
        {children}
      </main>

      <Footer />
    </div>
  );
}
