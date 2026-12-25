import { FooterUnlessHome } from "@/components/landing/FooterUnlessHome";
import { SiteFooter } from "@/components/landing/SiteFooter";
import Tracking from "@/components/tracking/Tracking";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <FooterUnlessHome>
        <SiteFooter />
      </FooterUnlessHome>
      <Tracking />
    </>
  );
}
