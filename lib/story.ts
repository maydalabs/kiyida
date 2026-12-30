import { initial, step, type State, type Action } from "./flow.ts";
export type Lang = "tr" | "en";
export type Journal = Readonly<{ history: readonly Action[]; cursor: number }>;
export const start: Journal = { history: [], cursor: 0 };
export const scenario: readonly Action[] = [
  "apply",
  "approveEkin",
  "cancelEkin",
  "approveDeniz",
];
export function snapshot(j: Journal): State {
  return j.history.slice(0, j.cursor).reduce(step, initial);
}
export type Control = Action | "back" | "forward" | "reset";
export function change(j: Journal, event: Control): Journal {
  if (event === "reset") return start;
  if (event === "back")
    return j.cursor > 0 ? { ...j, cursor: j.cursor - 1 } : j;
  if (event === "forward")
    return j.cursor < j.history.length ? { ...j, cursor: j.cursor + 1 } : j;
  const previous = snapshot(j);
  if (previous === step(previous, event)) return j;
  return {
    history: [...j.history.slice(0, j.cursor), event],
    cursor: j.cursor + 1,
  };
}
export const words = {
  tr: {
    title: "Başvurdum, Kabul Edildim mi?",
    line1: "Başvurdum,",
    line2: "Kabul Edildim mi?",
    nav: "Tasarım notları",
    play: "Filmi izle",
    close: "Kapat",
    language: "Dil",
    skip: "Demoya geç",
    tagline: "hangel için bağımsız çalışma",
    intro:
      "Moda sahilindeki temizlik için son bir yer kaldı. Deniz olarak başvur, sonra dernek adına kimin katılacağına karar ver.",
    jump: "İki tarafı da dene",
    poster: "Moda kıyısında temizlik yapan iki gönüllü, vapur ve martılar",
    event: "Kıyı temizliği",
    day: "Pazar, 10.00",
    free: "Son 1 yer",
    full: "Kontenjan dolu",
    you: "Gönüllü",
    ngo: "Dernek",
    team: "Kıyı Ekibi",
    applicants: "Başvurular",
    name: "Deniz",
    other: "Ekin",
    pick: "Onayla",
    idle: "Başvuruya açık",
    pending: "İnceleniyor",
    approved: "Kabul edildi",
    cancelled: "İptal edildi",
    waitlisted: "Yedekte",
    join: "Gönüllü ol",
    again: "Tekrar başvur",
    leave: "Başvurumu geri çek",
    cancelMe: "Katılımımı iptal et",
    undo: "Geri al",
    redo: "Yinele",
    reset: "Baştan",
    step: "Adım",
    initial: "Başlangıç",

    watch: "Örnek akışı oynat",
    pause: "Durdur",
    replay: "Yeniden oynat",
    notesTitle: "Bir başvurunun iki yüzü",
    foot: "Bağımsız bir arayüz denemesi. Kişiler ve etkinlik kurgusaldır. Gerçek başvuru gönderilmez.",
    notes: [
      [
        "Neden iki ekran?",
        "hangel İmece’de gönüllü başvurur, kuruluş başvuruyu değerlendirir. Bu örnekte iki tarafı aynı anda izleyerek hangi kararın gönüllüye nasıl yansıdığını görebilirsin.",
      ],
      [
        "Yer boşalınca ne olur?",
        "Bu senaryoda yedekteki kişi yeniden değerlendirmeye alınır. Dernek onay verene kadar yer açıktır. Bu, örnek için tasarlanmış bir kuraldır.",
      ],
      [
        "Nasıl deneyebilirsin?",
        "Deniz olarak başvur ve dernek ekranından Ekin’i seç. Ekin’in katılımını iptal et, sonra Deniz’i onayla. Geri alarak farklı kararlar verebilirsin. Dil değişince kaldığın yer korunur.",
      ],
      [
        "Teknik sınır",
        "İki görünüm tek bir React durumunu paylaşır. İkinci senaryoda her karar, açılan listenin sürümünü taşır. Eski bir sürümden gelen onay listeyi değiştiremez. Gerçek bir sistemde son yerin iki kişiye verilmesini önlemek için sunucu, yer kontrolünü ve onayı tek işlemde yapmalıdır. Bu demo yalnızca bu sekmede çalışır.",
      ],
    ],
    source: "İmece nasıl çalışıyor?",
    transcript: "Filmin özeti",
    captions:
      "Deniz ve Ekin son yer için başvurur. İki koordinatör aynı anda farklı kişileri seçer. Önce Ekin’in onayı ulaşır. Geç gelen onay işlenmez ve Deniz yedekte kalır. Ekin vazgeçtiğinde Deniz’in başvurusu yeniden incelenir. Ancak dernek onayladığında Deniz’in katılımı kesinleşir.",
    messages: {
      apply: "Deniz başvurdu. Karar dernekte.",
      approveDeniz: "Dernek son yeri Deniz’e verdi.",
      approveEkin: "Dernek son yeri Ekin’e verdi.",
      cancelDeniz: "Deniz vazgeçti. Bir yer açıldı.",
      cancelEkin: "Ekin vazgeçti. Bir yer açıldı.",
      withdraw: "Deniz başvurusunu geri çekti.",
    },
    headlines: {
      idle: "Ekibe katılmak ister misin?",
      pending: "Başvurun alındı.",
      approved: "Kabul edildin!",
      waitlisted: "Yedek listedesin.",
      cancelled: "Başvurun kapandı.",
    },
    body: {
      idle: "Eldiven ve çöp poşetini ekip getiriyor. Seninle sahilde buluşalım.",
      pending: "Henüz yerin ayrılmadı. Kıyı Ekibi başvurunu değerlendirecek.",
      approved:
        "Son yer senin. Pazar günü saat 10.00’da Moda İskelesi’nde buluşuyoruz.",
      waitlisted:
        "Son yer doldu. Yer açılırsa ekip başvurunu yeniden değerlendirecek.",
      cancelled: "Listede değilsin. Yer olduğu sürece yeniden başvurabilirsin.",
    },
    unavailable: "Şu an yer yok.",
    blocked: "Son yer ayrıldı. Kontenjan açılırsa yeniden başvurabilirsin.",
    againTitle: "Bir yer açıldı.",
    againBody:
      "Başvurun yeniden inceleniyor. Katılmak için hâlâ derneğin onayı gerekiyor.",
    begin: "Ekin başvurdu. Son yer hâlâ açık.",
    decide: "İki başvuru, tek yer. Kimi onaylıyorsun?",
    one: "Bir başvuru incelemede. Onay verirsen yer ayrılır.",
    reserved: "Yer ayrıldı. Katılımcı vazgeçerse iptali buradan işle.",
    none: "İncelenecek başvuru yok. Bir yer boş.",
    testCancel: "Vazgeçti",
    noEntry: "Başvuru bekleniyor",
    visitor: "Henüz başvurmadı",
    participant: "Katılımcı",
  },
  en: {
    title: "I applied. Am I in?",
    line1: "I applied.",
    line2: "Am I in?",
    nav: "Design notes",
    play: "Play film",
    close: "Close",
    language: "Language",
    skip: "Skip to demo",
    tagline: "Independent concept for hangel",
    intro:
      "There’s one spot left for a shoreline cleanup in Moda. Apply as Deniz, then switch sides and decide who joins.",
    jump: "Try both sides",
    poster:
      "Two volunteers cleaning the Moda shore with a ferry and seagulls behind them",
    event: "Shoreline cleanup",
    day: "Sunday, 10 AM",
    free: "1 spot left",
    full: "No spots left",
    you: "Volunteer",
    ngo: "Nonprofit",
    team: "Coastal Crew",
    applicants: "Applications",
    name: "Deniz",
    other: "Ekin",
    pick: "Approve",
    idle: "Open",
    pending: "In review",
    approved: "Accepted",
    cancelled: "Cancelled",
    waitlisted: "Waitlisted",
    join: "Volunteer",
    again: "Apply again",
    leave: "Withdraw application",
    cancelMe: "Cancel my spot",
    undo: "Undo",
    redo: "Redo",
    reset: "Restart",
    step: "Step",
    initial: "Start",

    watch: "Play sample journey",
    pause: "Stop",
    replay: "Replay",
    notesTitle: "Two sides of one application",
    foot: "Independent interface study. Fictional people and event. No real applications are sent.",
    notes: [
      [
        "Why two screens?",
        "On hangel İmece, volunteers apply and the organization reviews applications. Seeing both views together shows how each decision affects the volunteer.",
      ],
      [
        "What if a spot opens?",
        "In this example, waitlisted applicants return to review. The spot remains open until the organizer approves someone. This is a proposed rule for the demo.",
      ],
      [
        "How to try it",
        "Apply as Deniz, then choose Ekin on the nonprofit side. Cancel Ekin’s spot and approve Deniz. Undo any step to try a different outcome. Changing language preserves your place.",
      ],
      [
        "Technical scope",
        "Both views share one React state. In the second scenario, each approval carries a list version. Outdated approvals cannot change the list. A live service would need an atomic capacity check and approval on the server to prevent double booking. This simulation only runs in this tab.",
      ],
    ],
    source: "How İmece works",
    transcript: "Film summary",
    captions:
      "Two volunteers apply for the last spot. Two coordinators choose different people. Ekin’s approval arrives first. The late approval is ignored and Deniz remains on the waitlist. When Ekin cancels, Deniz returns to review. Only approval by the nonprofit confirms the spot.",
    messages: {
      apply: "Deniz applied. The nonprofit decides.",
      approveDeniz: "The team gave Deniz the last spot.",
      approveEkin: "The team gave Ekin the last spot.",
      cancelDeniz: "Deniz cancelled. A spot opened up.",
      cancelEkin: "Ekin cancelled. A spot opened up.",
      withdraw: "Deniz withdrew the application.",
    },
    headlines: {
      idle: "Want to join the crew?",
      pending: "Application received.",
      approved: "You’re in!",
      waitlisted: "You’re on the waitlist.",
      cancelled: "Application closed.",
    },
    body: {
      idle: "We’ll bring the gloves and bags. Meet us by the water.",
      pending:
        "Your spot is still unconfirmed. The Coastal Crew will review your application.",
      approved:
        "The last spot is yours. Meet us at Moda Pier on Sunday at 10 AM.",
      waitlisted:
        "The last spot is taken. The team will review your application again if one opens up.",
      cancelled: "You’re off the list. You can reapply while there’s a spot.",
    },
    unavailable: "No spots left.",
    blocked: "The last spot is taken. You can apply when a spot opens up.",
    againTitle: "A spot opened up.",
    againBody:
      "Your application is back in review. You still need approval from the nonprofit.",
    begin: "Ekin has applied. One spot is still available.",
    decide: "Two applications, one spot. Who gets it?",
    one: "One application in review. Approval reserves the spot.",
    reserved: "The spot is taken. If the volunteer drops out, record it here.",
    none: "No applications to review. One spot is open.",
    testCancel: "Dropped out",
    noEntry: "Awaiting applications",
    visitor: "Hasn’t applied yet",
    participant: "Attending",
  },
} as const;
