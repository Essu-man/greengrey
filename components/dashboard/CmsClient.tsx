"use client";

import { useState } from "react";
import { Save, FileEdit, CheckCircle2, Loader2 } from "lucide-react";
import { updateCmsContent } from "@/lib/actions/cmsActions";
import { useRouter } from "next/navigation";

interface CmsItem {
  id?: string;
  key: string;
  section: string;
  content: string;
}

interface CmsClientProps {
  cmsItems: CmsItem[];
}

export default function CmsClient({ cmsItems = [] }: CmsClientProps) {
  const getItemValue = (key: string, fallback: string) => {
    const item = cmsItems.find((i) => i.key === key);
    return item ? item.content : fallback;
  };

  const [heroTitle, setHeroTitle] = useState(getItemValue("hero_title", "Stay Comfortably. Experience GreenGray."));
  const [heroSubtitle, setHeroSubtitle] = useState(
    getItemValue("hero_subtitle", "Warm boutique hospitality and serene comfort across our two locations: GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra).")
  );
  const [aboutText, setAboutText] = useState(
    getItemValue(
      "about_text",
      "GreenGray Guest House offers serene boutique accommodation across Kumasi and Kwabenya (Accra), tailored for business travelers, families, and weekend retreats."
    )
  );

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    await updateCmsContent([
      { key: "hero_title", section: "HERO", content: heroTitle },
      { key: "hero_subtitle", section: "HERO", content: heroSubtitle },
      { key: "about_text", section: "ABOUT", content: aboutText },
    ]);

    setLoading(false);
    setSuccess(true);
    router.refresh();

    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Public Website Content Engine
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            CMS Content Editor
          </h1>
        </div>

        {success && (
          <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Changes Published Live!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">Hero Section Text</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
                Main Headline (H1)
              </label>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm font-serif font-bold text-[#24332F]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
                Supporting Subtitle
              </label>
              <textarea
                rows={2}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs text-[#24332F]"
                required
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2]">
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">About Section Copy</h3>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
              Guest House Description
            </label>
            <textarea
              rows={4}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs text-[#24332F]"
              required
            />
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2] flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-[#24332F] hover:bg-[#1b2724] text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all active:scale-95"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Publish Content Updates
          </button>
        </div>
      </form>
    </div>
  );
}
