import { MidPageBanners } from "@/components/banners/mid-page-banners";
import { Container } from "@/components/commons/container";

/** The `mid_page` banners from the admin; empty when there are none. */
export function PromoBanners() {
  return (
    <section className="bg-white">
      <Container>
        <MidPageBanners fallback={null} />
      </Container>
    </section>
  );
}
