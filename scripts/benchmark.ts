import { countTokens as countO200k } from "gpt-tokenizer/encoding/o200k_base";
import { countTokens as countCl100k } from "gpt-tokenizer/encoding/cl100k_base";
import { normalizePersianText } from "../src/lib/normalizer";

interface BenchmarkSample {
  id: number;
  category: string;
  text: string;
}

const SAMPLES: BenchmarkSample[] = [
  {
    id: 1,
    category: "خبر فناوری",
    text: "شركت هاي فناوري در سال 2025 سرمايه گذاري بيشتري روي مدل هاي زباني بزرگ انجام مي دهند . اين روند باعث كاهش هزينه ها مي شود .",
  },
  {
    id: 2,
    category: "مستندات فنی + لینک",
    text: "براي نصب نسخه 2.4 به آدرس https://example.com/docs/v2 مراجعه كنيد يا به dev2025@company.io ايميل بزنيد .",
  },
  {
    id: 3,
    category: "پست شبکه‌های اجتماعی",
    text: "واقعا نمي دونم چرا بعضي ها هنوز از كيبورد عربي استفاده مي كنن !   يه كم دقت كنيد لطفا ، متن ها خيلي ناخوانا مي شه .",
  },
  {
    id: 4,
    category: "متن علمی و دانشگاهی",
    text: "پردازش زبان طبيعي يكي از زيرشاخه هاي مهم هوش مصنوعي است كه به تعامل ميان رايانه ها و زبان انسان ها مي پردازد .",
  },
  {
    id: 5,
    category: "ایمیل اداری",
    text: "با سلام و احترام ، پيرو جلسه روز گذشته گزارش نهايي پروژه ها پيوست مي باشد . لطفا تا ساعت 16 بررسي فرماييد .",
  },
  {
    id: 6,
    category: "نقد و بررسی محصول",
    text: "كيفيت ساخت اين لپ تاپ نسبت به مدل هاي قبلي خيلي بهتر و سبك تر شده ، اما عمر باتري آن هنوز جاي پيشرفت دارد .",
  },
  {
    id: 7,
    category: "مقاله برنامه‌نویسی",
    text: "در TypeScript نوشتن تست هاي واحد با Vitest باعث مي شود خطاها خيلي سريع تر و قبل از انتشار كشف شوند .",
  },
  {
    id: 8,
    category: "متن ادبی (با استثناها)",
    text: "ساقي بيار جام مي ناب را كه هواي بهاري و لباس تر از باران ، حال و هواي ديگري به شهر مي دهد .",
  },
  {
    id: 9,
    category: "پیام پشتیبانی کاربر",
    text: "سلام وقت بخير ، من ديروز سفارش شماره 48291 را ثبت كردم ولي هنوز پيامك ارسال نشده است . مي شه پيگيري كنيد ؟",
  },
  {
    id: 10,
    category: "پرامپت هوش مصنوعی",
    text: "لطفا اين متن را به صورت خلاصه و ساختارمند بازنويسي كن و نكات كليدي آن را در قالب 5 مورد مهم فهرست كن .",
  },
];

function formatDelta(before: number, after: number): string {
  const diff = after - before;
  const pct = before > 0 ? ((diff / before) * 100).toFixed(1) : "0.0";
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff} (${sign}${pct}%)`;
}

let totalO200kBefore = 0;
let totalO200kAfter = 0;
let totalCl100kBefore = 0;
let totalCl100kAfter = 0;

console.log(
  "| # | دسته‌بندی | `o200k_base` (قبل ← بعد) | تغییر `o200k` | `cl100k_base` (قبل ← بعد) | تغییر `cl100k` |",
);
console.log("|---:|---|---:|---:|---:|---:|");

for (const sample of SAMPLES) {
  const normalized = normalizePersianText(sample.text);

  const oBefore = countO200k(sample.text);
  const oAfter = countO200k(normalized);
  const cBefore = countCl100k(sample.text);
  const cAfter = countCl100k(normalized);

  totalO200kBefore += oBefore;
  totalO200kAfter += oAfter;
  totalCl100kBefore += cBefore;
  totalCl100kAfter += cAfter;

  console.log(
    `| ${sample.id} | ${sample.category} | ${oBefore} → ${oAfter} | ${formatDelta(oBefore, oAfter)} | ${cBefore} → ${cAfter} | ${formatDelta(cBefore, cAfter)} |`,
  );
}

console.log(
  `| **مجموع** | **۱۰ نمونه‌ی آزمایشی** | **${totalO200kBefore} → ${totalO200kAfter}** | **${formatDelta(totalO200kBefore, totalO200kAfter)}** | **${totalCl100kBefore} → ${totalCl100kAfter}** | **${formatDelta(totalCl100kBefore, totalCl100kAfter)}** |`,
);