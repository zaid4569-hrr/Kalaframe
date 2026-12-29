import { Award, Layers, ShieldCheck, Truck } from "lucide-react";

const PILLARS = [
  {
    icon: Layers,
    title: "Seasoned Indian Teak & Brass",
    description:
      "Kiln-dried Nilambur teak, Burma walnut, and solid brushed brass—never hollow MDF or plastic.",
  },
  {
    icon: Award,
    title: "310 GSM Archival Pigment Prints",
    description:
      "Printed on acid-free cotton rag with 12-ink Canon Lucia Pro pigments rated for 80+ years without fading.",
  },
  {
    icon: ShieldCheck,
    title: "Shatterproof Museum Acrylic",
    description:
      "Crystal-clear 2mm UV-filtering cast acrylic that looks like glass and survives pan-India transit.",
  },
  {
    icon: Truck,
    title: "48-Hour Dispatch & Free Replacement",
    description:
      "Custom-built in our Jaipur workshop, bubble-crated, and replaced free if damaged in transit.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-16 sm:py-20 bg-[#F2EFE9]/70 border-y border-[#141413]/8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
            The KalaFrame Standard
          </p>
          <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
            Why 4,800+ Indian Homes Trust Our Craft
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#141413]/10 bg-white p-6 space-y-3"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#141413]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
