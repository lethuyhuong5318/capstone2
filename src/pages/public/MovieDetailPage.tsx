import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Play, Ticket, Star, MapPin } from "lucide-react";

import { fetchLiveMovieById } from "@/services/movieApiService";
import { fetchShowtimesByMovie } from "@/services/showtimeService";

import { cities } from "@/mocks/cinemas";

import TrailerModal from "@/components/movie/TrailerModal";
import ShowtimeSelector from "@/components/cinema/ShowtimeSelector";
import DateSelector from "@/components/cinema/DateSelector";
import AgeBadge from "@/components/movie/AgeBadge";
import ReviewSection from "@/components/movie/ReviewSection";
import PosterPlaceholder from "@/components/common/PosterPlaceholder";

import { formatDuration, formatFullDate } from "@/utils/format";

export default function MovieDetailPage() {
  const { movieId } = useParams();

  const id = Number(movieId);

  const [trailerOpen, setTrailerOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [city, setCity] = useState(cities[0]);

  // =====================================================
  // LẤY THÔNG TIN PHIM
  // =====================================================

  const {
    data: movie,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["live-movie", id],
    queryFn: () => fetchLiveMovieById(id),
    enabled: Number.isFinite(id),
  });

  // =====================================================
  // LẤY LỊCH CHIẾU THEO PHIM
  // =====================================================

  const {
    data: showtimes = [],
    isLoading: isLoadingShowtimes,
  } = useQuery({
    queryKey: ["showtimes", id],
    queryFn: () => fetchShowtimesByMovie(id),
    enabled: Number.isFinite(id),
  });

  // =====================================================
  // LẤY DANH SÁCH NGÀY CÓ LỊCH CHIẾU
  // =====================================================

const allDates = useMemo(() => {
  const dates = new Set<string>();

  if (!Array.isArray(showtimes)) {
    return [];
  }

  for (const showtime of showtimes) {
    const date = showtime.ngayChieuGioChieu?.split(" ")[0];

    if (date) {
      dates.add(date);
    }
  }

  return Array.from(dates).sort();
}, [showtimes]);
  // =====================================================
  // NGÀY ĐANG CHỌN
  // =====================================================

  const activeDate =
    selectedDate ?? allDates[0] ?? null;

  // =====================================================
  // LOADING PHIM
  // =====================================================

  if (isLoading) {
    return (
      <div className="container-app py-8 text-text-muted">
        Đang tải...
      </div>
    );
  }

  // =====================================================
  // LỖI PHIM
  // =====================================================

  if (isError) {
    return (
      <div className="container-app py-8 text-error">
        Không tải được thông tin phim. Vui lòng thử lại sau.
      </div>
    );
  }

  // =====================================================
  // KHÔNG CÓ PHIM
  // =====================================================

  if (!movie) {
    return (
      <div className="container-app py-8">
        Không tìm thấy phim.
      </div>
    );
  }

  return (
    <div>
      {/* =====================================================
          BACKDROP
      ===================================================== */}

      <div className="relative h-64 sm:h-80">
        <PosterPlaceholder
          label={`Backdrop · ${movie.name}`}
          src={movie.backdropUrl}
          className="h-full w-full"
          rounded="rounded-none"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-bg to-black/10" />
      </div>

      {/* =====================================================
          THÔNG TIN PHIM
      ===================================================== */}

      <div className="container-app relative -mt-20 pb-12">
        <div className="flex flex-col gap-6 md:flex-row">

          <PosterPlaceholder
            label={movie.name}
            src={movie.posterUrl}
            className="aspect-[2/3] w-40 shrink-0 shadow-lg shadow-black/40 sm:w-56"
          />

          <div className="flex-1 pt-4 md:pt-16">

            <h1 className="text-2xl font-bold sm:text-3xl">
              {movie.name}
            </h1>

            <p className="text-sm text-text-muted">
              {movie.englishName}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-text-muted">

              <AgeBadge rating={movie.ageRating} />

              <span>
                {movie.genres.join(", ")}
              </span>

              <span>·</span>

              <span>
                {formatDuration(movie.durationMinutes)}
              </span>

              <span>·</span>

              <span>
                Khởi chiếu {formatFullDate(movie.releaseDate)}
              </span>

              <span className="flex items-center gap-1 text-accent">
                <Star
                  size={14}
                  fill="currentColor"
                />

                {movie.rating.toFixed(1)}
              </span>

            </div>

            {/* THÔNG TIN KHÁC */}

            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:max-w-md">

              <MetaRow
                label="Đạo diễn"
                value={movie.director}
              />

              <MetaRow
                label="Diễn viên"
                value={movie.cast.join(", ")}
              />

              <MetaRow
                label="Quốc gia"
                value={movie.country}
              />

              <MetaRow
                label="Ngôn ngữ"
                value={movie.language}
              />

            </dl>

            {/* MÔ TẢ */}

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-text-muted">
              {movie.description}
            </p>

            {/* BUTTON */}

            <div className="mt-5 flex gap-3">

              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="flex items-center gap-2 rounded-md bg-surface-elevated px-4 py-2.5 text-sm font-medium hover:bg-border"
              >
                <Play
                  size={16}
                  fill="currentColor"
                />

                Xem trailer
              </button>

              {movie.isShowing && (
                <a
                  href="#showtimes"
                  className="flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold hover:bg-primary-hover"
                >
                  <Ticket size={16} />

                  Đặt vé
                </a>
              )}

            </div>
          </div>
        </div>

        {/* =====================================================
            LỊCH CHIẾU
        ===================================================== */}

        {movie.isShowing && (
          <div
            id="showtimes"
            className="mt-10 scroll-mt-20"
          >

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-xl font-semibold">
                Lịch chiếu
              </h2>

              <div className="flex items-center gap-2 text-sm text-text-muted">

                <MapPin size={16} />

                <select
                  value={city}
                  onChange={(e) =>
                    setCity(e.target.value)
                  }
                  className="input w-auto"
                >

                  {cities.map((c) => (
                    <option
                      key={c}
                      value={c}
                    >
                      {c}
                    </option>
                  ))}

                </select>

              </div>

            </div>

            {/* ĐANG LOAD LỊCH CHIẾU */}

            {isLoadingShowtimes ? (
              <p className="text-text-muted">
                Đang tải lịch chiếu...
              </p>
            ) : allDates.length === 0 ? (

              <p className="text-text-muted">
                Chưa có lịch chiếu tại khu vực này.
              </p>

            ) : (

              <>
                {/* NGÀY */}

                <DateSelector
                  dates={allDates}
                  activeDate={activeDate}
                  onSelect={setSelectedDate}
                />

                {/* SUẤT CHIẾU */}

                {activeDate && (
                  <div className="mt-4">

                    <ShowtimeSelector
                      showtimes={showtimes}
                      selectedDate={activeDate}
                    />

                  </div>
                )}

              </>

            )}

          </div>
        )}

        {/* =====================================================
            REVIEW
        ===================================================== */}

        <div className="mt-10">
          <ReviewSection movieId={movie.id} />
        </div>

      </div>

      {/* =====================================================
          TRAILER
      ===================================================== */}

      <TrailerModal
        open={trailerOpen}
        trailerUrl={movie.trailerUrl}
        onClose={() => setTrailerOpen(false)}
      />

    </div>
  );
}

// =====================================================
// META ROW
// =====================================================

function MetaRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <>
      <dt className="text-text-muted">
        {label}
      </dt>

      <dd className="line-clamp-1">
        {value}
      </dd>
    </>
  );
}