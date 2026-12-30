import { CalendarCheck, CalendarClock, CalendarDays, Clock, History, SlidersHorizontal } from "lucide-react";
import Appointments, { BookingTimes } from "@/components/admin/Appointments";
import { Box, Empty, Head, Stats, Tabs, Title } from "@/components/admin/Parts";
import { appointmentCounts, getBooking, listAppointments } from "@/lib/server/appointments";
import { requireUser } from "@/lib/server/auth";
import { appointmentAction, bookingTimesAction, deleteAppointmentAction } from "../../actions";

export const metadata = { title: "Appointments" };

export default async function AppointmentsPage({ searchParams }) {
  await requireUser("owner");
  const show = (await searchParams).show === "past" ? "past" : "upcoming", [items, n, times] = await Promise.all([listAppointments(show), appointmentCounts(), getBooking()]);
  return (<>
    <Title icon={CalendarDays} text="Requests from the Book a Consultation page. A time that was requested or confirmed cannot be booked a second time.">Appointments</Title>
    <Stats className="mb-7 xl:grid-cols-4" items={[["Waiting", n.waiting, "Need your answer", null, Clock], ["Today", n.today, "Requested or confirmed", null, CalendarClock], ["Confirmed", n.confirmed, "From today on", null, CalendarCheck], ["All", n.total, "Since the start", null, History]]} />
    <div className="mb-5"><Tabs label="Appointments" now={show} tabs={[["upcoming", "Upcoming", CalendarDays, n.upcoming], ["past", "Past and closed", History, n.total - n.upcoming]]} /></div>
    {items.length ? <Appointments items={items.map(({ id, ref, at, day, slot, topic, status, data }) => ({ id, ref, at, day, slot, topic, status, data }))} change={appointmentAction} remove={deleteAppointmentAction} /> : <Empty icon={CalendarDays} title="Nothing here">{show === "past" ? "Past, declined and cancelled appointments appear here." : "New requests appear here as soon as someone chooses a time."}</Empty>}
    <Box className="mt-7"><Head icon={SlidersHorizontal}>Weekdays and times</Head><BookingTimes key={JSON.stringify(times)} value={times} action={bookingTimesAction} /></Box>
  </>);
}
