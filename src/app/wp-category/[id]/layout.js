import Header from "@/src/components/header/Header";
import Footer from "@/src/components/footer/Footer";

export const metadata = {
  title: "Category Detail — Frontend",
};

export default function wp_categoryLayout({ children }) {
  return (
    <div
      style={{
        fontFamily: "Open Sans, sans-serif",
        background: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <Header />
      <main style={{ maxWidth: "1400px", margin: "0 auto", padding: "30px 20px" }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
