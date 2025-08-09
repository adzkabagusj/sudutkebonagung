import { fetcher, ProfilDesa } from "@/lib/api";
import { BlocksRenderer } from "@strapi/blocks-react-renderer";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProfileHero from "@/components/ProfileHero";
import ProfileMap from "@/components/ProfileMap";
import ProfileBentoGallery from "@/components/ProfileBentoGallery";
import Image from "next/image";
import DusunSlider from "@/components/DusunSlider";

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface p-6 rounded-lg shadow-md text-center">
      <p className="text-text_secondary text-sm">{label}</p>
      <p className="text-2xl font-bold text-grey-800 mt-1">{value}</p>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const desaNama = params.slug.charAt(0).toUpperCase() + params.slug.slice(1);
  return {
    title: `Profil Desa ${desaNama}`,
    description: `Informasi lengkap mengenai profil, sejarah, dan potensi Desa ${desaNama}.`,
  };
}

const createSafeImageUrl = (imageObject: any) => {
  // Jika tidak ada objek gambar atau URL, gunakan URL placeholder dari internet
  if (!imageObject || !imageObject.url) {
    return "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png";
  }

  // Safely get the best available image format
  let imagePath =
    imageObject.formats?.medium?.url ??
    imageObject.formats?.small?.url ??
    imageObject.url;

  // Return the absolute URL directly if it's already one
  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // Construct the full URL from the relative path
  return `${
    process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"
  }${imagePath}`;
};

export default async function ProfilDesaPage({
  params,
}: {
  params: { slug: string };
}) {
  const desaNama = params.slug.charAt(0).toUpperCase() + params.slug.slice(1);

  const response = await fetcher(`/api/profil-desas`, {
    filters: { nama_desa: { $eq: desaNama } },
    populate: {
      galeri: true,
      foto_struktur_pemerintahan: true,
      daftar_perangkat: {
        populate: {
          foto: true,
        },
      },
    },
  });

  if (!response.data || response.data.length === 0) {
    notFound();
  }

  const profil: ProfilDesa = response.data[0];

  return (
    <main>
      <ProfileHero namaDesa={profil.nama_desa} galleryImages={profil.galeri} />

      <div className="container mx-auto px-6 py-16">
        {/* Deskripsi */}
        <section className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-grey-800 mb-4 mt-8">
            Tentang Desa {profil.nama_desa}
          </h2>
          <div className="prose prose-lg max-w-none mx-auto text-left">
            <BlocksRenderer content={profil.deskripsi_desa} />
          </div>
        </section>

        {/* Info Kunci */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 my-16 max-w-4xl mx-auto">
          <InfoCard label="Luas Wilayah" value={profil.luas_wilayah} />
          <InfoCard label="Jumlah Penduduk" value={profil.jumlah_penduduk} />
          <InfoCard label="Jumlah Dusun" value={profil.jumlah_dusun} />
        </section>

        {/* Map Desa Plumbungan */}
        <ProfileMap namaDesa={profil.nama_desa} />

        {/* 4 Dusun di Plumbungan */}
        <DusunSlider />

        {/* Sejarah */}
        {profil.sejarah_desa && (
          <section className="max-w-4xl mx-auto text-center my-28">
            <h2 className="text-3xl font-bold text-grey-800 mb-4">
              Sejarah Desa
            </h2>
            <div className="prose prose-lg max-w-none mx-auto text-left">
              <BlocksRenderer content={profil.sejarah_desa} />
            </div>
          </section>
        )}

        {/* Foto Struktur Pemerintahan */}
        {profil.foto_struktur_pemerintahan && (
          <section className="my-28 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-grey-800 mb-6 text-center">
              Struktur Perangkat Desa
            </h2>
            <div className="relative w-full aspect-video rounded-lg shadow-lg overflow-hidden border">
              <Image
                src={createSafeImageUrl(profil.foto_struktur_pemerintahan)}
                alt={`Foto struktur pemerintahan Desa ${profil.nama_desa}`}
                fill
                className="object-contain" // object-contain is great for official charts
              />
            </div>
          </section>
        )}

        {profil.daftar_perangkat && profil.daftar_perangkat.length > 0 && (
          <section className="my-16 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-grey-800 mb-8 text-center">
              Daftar Perangkat Desa
            </h2>
            <div className="space-y-8">
              {profil.daftar_perangkat.map((perangkat) => (
                <div
                  key={perangkat.id}
                  className="flex flex-col sm:flex-row items-center bg-surface p-6 rounded-xl shadow-md gap-6">
                  <div className="relative w-32 h-40 sm:w-44 sm:h-56 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={createSafeImageUrl(perangkat.foto)}
                      alt={`Foto ${perangkat.nama}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="text-3xl font-bold text-text_primary">
                      {perangkat.nama}
                    </h3>
                    <p className="text-primary text-xl font-semibold mt-1">
                      {perangkat.jabatan}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Gallery Desa */}
        <ProfileBentoGallery
          images={profil.galeri}
          namaDesa={profil.nama_desa}
        />
      </div>
    </main>
  );
}
