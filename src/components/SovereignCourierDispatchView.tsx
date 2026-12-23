import { useState } from 'react';
import {
  CheckCircle2,
  Globe2,
  MapPin,
  PackageCheck,
  PlusCircle,
  Truck,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { REGIONAL_CHAPTERS } from '../domain/i18n';
import type {
  CourierDispatchRecord,
  CourierRouteVehicle,
  OrderTransitStage,
} from '../domain/operationsStore';
import type { CovenantOrder, LocalHouse } from '../storage/localDb';

interface SovereignCourierDispatchViewProps {
  vehicles: CourierRouteVehicle[];
  orders: CovenantOrder[];
  houses: LocalHouse[];
  currency: CurrencyCode;
  dispatches: Record<string, CourierDispatchRecord>;
  onAddVehicle: (input: Omit<CourierRouteVehicle, 'id' | 'activeLoads'>) => void;
  onAdvanceOrderDispatch: (
    order: CovenantOrder,
    nextStage: OrderTransitStage,
    driverName: string,
  ) => void;
}

const NEXT_STAGE_MAP: Record<
  Exclude<OrderTransitStage, 'QR_RECEIPT_CONFIRMED'>,
  { next: OrderTransitStage; btnLabel: string }
> = {
  ORDER_SEALED: {
    next: 'DISPATCHED_COURIER',
    btnLabel: 'Claim & Dispatch Courier Van →',
  },
  DISPATCHED_COURIER: {
    next: 'ARRIVED_HOUSE_HUB',
    btnLabel: 'Mark Arrived at Local House Hub →',
  },
  ARRIVED_HOUSE_HUB: {
    next: 'QR_RECEIPT_CONFIRMED',
    btnLabel: 'Sign House-Head QR Proof-of-Delivery ✓',
  },
};

export function SovereignCourierDispatchView({
  vehicles,
  orders,
  houses,
  currency,
  dispatches,
  onAddVehicle,
  onAdvanceOrderDispatch,
}: SovereignCourierDispatchViewProps) {
  const [corridorName, setCorridorName] = useState('');
  const [driverSteward, setDriverSteward] = useState('');
  const [vehicleType, setVehicleType] = useState('Cold-Chain Van / Covered Pickup');
  const [chapterRegion, setChapterRegion] = useState(REGIONAL_CHAPTERS[1]?.name ?? 'Goshen East Africa');
  const [schedule, setSchedule] = useState('Wednesdays & Saturdays • 7:00 AM');
  const [selectedDriver, setSelectedDriver] = useState(
    vehicles[0]?.driverSteward ?? 'Brother Titus N.',
  );
  const [banner, setBanner] = useState<string | null>(null);

  function handleRegisterVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!corridorName.trim() || !driverSteward.trim()) return;
    onAddVehicle({
      corridorName: corridorName.trim(),
      driverSteward: driverSteward.trim(),
      vehicleType: vehicleType.trim() || 'Courier Van',
      chapterRegion,
      schedule: schedule.trim() || 'Weekly Corridor',
    });
    setBanner(`Registered Sovereign Courier Corridor "${corridorName.trim()}"!`);
    setCorridorName('');
    setDriverSteward('');
  }

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
          <Truck className="h-3.5 w-3.5" />
          Pillar 6: Sovereign Courier &amp; House Hub Dispatch Board
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
          Independent Christian Logistics Corridors, Cold-Chain Runs &amp;{' '}
          <span className="text-[#f4d08a]">QR Proof-of-Delivery</span>
        </h2>
        <p className="mt-1 max-w-3xl text-xs text-slate-200 sm:text-sm">
          Connects farms, manufacturers, and Diaspora senders directly to 5–15 family Local House
          pickup hubs—cutting freight costs while sealing offline QR delivery confirmations.
        </p>
      </section>

      {banner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {banner}
          </span>
          <button onClick={() => setBanner(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* ACTIVE CORRIDORS + HOUSE PICKUP HUBS */}
      <div className="grid gap-4 md:grid-cols-3">
        {vehicles.map((v) => (
          <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#13315c]/10 px-2.5 py-0.5 text-[10px] font-extrabold text-[#13315c]">
                {v.chapterRegion}
              </span>
              <span className="text-[11px] font-bold text-emerald-700">
                {v.activeLoads} Active Loads
              </span>
            </div>
            <h3 className="mt-2 text-sm font-extrabold text-[#13315c]">{v.corridorName}</h3>
            <p className="mt-1 text-xs text-slate-600">
              Driver Steward: <strong>{v.driverSteward}</strong> • {v.vehicleType}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#8a5d14]">{v.schedule}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LIVE DISPATCH QUEUE */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#13315c]">
              Live Order &amp; House Bulk Dispatch Board ({orders.length} Orders)
            </h3>
            <select
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.driverSteward}>
                  Active Driver: {v.driverSteward}
                </option>
              ))}
            </select>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-600">
              No queued orders yet—place an order in your Covenant Basket to dispatch it across a
              Sovereign Courier corridor!
              <div className="mt-3 text-[11px] font-bold text-[#13315c]">
                Active Local House Drop Hubs:{' '}
                {houses.map((h) => `${h.name} (Next Bulk: ${h.nextBulkBuy})`).join(' • ')}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => {
                const rec = dispatches[ord.id];
                const stage: OrderTransitStage = rec?.stage ?? 'ORDER_SEALED';
                const stepAction =
                  stage !== 'QR_RECEIPT_CONFIRMED' ? NEXT_STAGE_MAP[stage] : null;
                return (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#13315c]">
                        {ord.id}
                      </span>
                      <span className="font-extrabold text-[#13315c]">
                        {formatMoney(ord.finalPayableUsd, currency)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#c8963e]" />
                        Drop Hub: <strong>{ord.deliveryHouse}</strong>
                      </span>
                      <span>• {ord.courierRoute}</span>
                      {ord.diasporaRecipient && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-[#8a5d14]">
                          <Globe2 className="h-3 w-3" />
                          Diaspora → {ord.diasporaRecipient.recipientName}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                      <div>
                        <span className="font-extrabold text-emerald-800">
                          Status: {stage.replace(/_/g, ' ')}
                        </span>
                        {rec?.assignedDriver && (
                          <span className="ml-2 text-slate-500">
                            (Courier: {rec.assignedDriver})
                          </span>
                        )}
                        {rec?.houseHeadQrSeal && (
                          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                            QR Delivery Digest: {rec.houseHeadQrSeal}
                          </div>
                        )}
                      </div>

                      {stepAction ? (
                        <button
                          type="button"
                          onClick={() => {
                            onAdvanceOrderDispatch(ord, stepAction.next, selectedDriver);
                            setBanner(
                              `Updated ${ord.id} → ${stepAction.next.replace(/_/g, ' ')}`,
                            );
                          }}
                          className="rounded-xl bg-[#13315c] px-3 py-1.5 font-extrabold text-white hover:bg-[#1b4378]"
                        >
                          {stepAction.btnLabel}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                          <PackageCheck className="h-4 w-4" />
                          Delivered &amp; QR Sealed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* REGISTER NEW SOVEREIGN COURIER VEHICLE / CORRIDOR */}
        <form
          onSubmit={handleRegisterVehicle}
          className="space-y-4 rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
            <PlusCircle className="h-5 w-5 text-[#c8963e]" />
            Register Vouched Courier Corridor / Van
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Route / Corridor Name
            </label>
            <input
              required
              value={corridorName}
              onChange={(e) => setCorridorName(e.target.value)}
              placeholder="e.g., Route #7 — Rift Valley Grain & Dairy Run"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Driver Steward
              </label>
              <input
                required
                value={driverSteward}
                onChange={(e) => setDriverSteward(e.target.value)}
                placeholder="e.g., Brother Amos K."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Vehicle Type
              </label>
              <input
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Regional Chapter
            </label>
            <select
              value={chapterRegion}
              onChange={(e) => setChapterRegion(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {REGIONAL_CHAPTERS.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Weekly Dispatch Schedule
            </label>
            <input
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#c8963e] py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#b08030]"
          >
            Publish Sovereign Courier Corridor
          </button>
        </form>
      </div>
    </div>
  );
}
