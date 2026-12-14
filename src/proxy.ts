import { NextRequest, NextResponse } from "next/server";

// Subdomain тусгаарлалт.
//
// menu.cosmotrade.mn нь ижил Next.js app руу proxy хийгддэг (NGINX). Тусдаа
// app, тусдаа build, тусдаа PM2 process хэрэггүй — ялгааг зөвхөн Host
// толгойгоор хийнэ.
//
//   1. menu.* subdomain ЗӨВХӨН нийтийн хоолны цэсийг (/menu) харуулна. Ямар
//      ч зам ирсэн /menu руу rewrite — хаяг өөрчлөгдөхгүй.
//   2. Kiosk (санал хураалт) ТҮР НУУГДСАН: тогоочид хэцүү байсан тул болиулсан.
//      Код устгаагүй — буцааж асаах бол MENU_HOST_PATH-ийг KIOSK_PATH болгоно.
//      Үндсэн домэйн дээр /kiosk хаалттай хэвээр.
//
// rewrite (redirect биш) учир subdomain дээрх хаяг өөрчлөгдөхгүй.

const MENU_HOST_PREFIX = "menu.";
const PUBLIC_MENU_PATH = "/menu";
const KIOSK_PATH = "/kiosk";

/** menu.* subdomain-ийн харуулах хуудас. */
const MENU_HOST_PATH = PUBLIC_MENU_PATH;

// Дээд түвшний нийтийн файл (public/-ийн лого, app/icon.svg, apple-icon.png).
// Эдгээрийг хөндөхгүй. Шрифт, JS нь /_next/ дотор тул matcher алгасна.
//
// ЗӨВХӨН нэг сегмент: өмнө нь аль ч өргөтгөлтэй замыг өнгөрөөдөг байсан тул
// "/course/1.a" шиг замыг dynamic route хүлээн авч, дотоод хуудас menu.*
// дээр гарчихдаг байв. public/-д дэд хавтас нэмбэл энд тусгах хэрэгтэй.
//
// matcher-ийн оронд энд шалгасан: matcher нь МӨР бөгөөд доторх ташуу зураас
// амархан алдагддаг, regex литерал найдвартай.
const ROOT_FILE = /^\/[^/]+\.[a-zA-Z0-9]+$/;

// Локал хөгжүүлэлтэд subdomain байхгүй тул /kiosk-ийг шууд туршиж болно.
// Host толгойд итгэхгүй: клиент "Host: localhost" гэж хуурамчаар илгээж чадна.
const IS_DEV = process.env.NODE_ENV !== "production";

export function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const { pathname } = req.nextUrl;

  if (ROOT_FILE.test(pathname)) return NextResponse.next();

  if (host.startsWith(MENU_HOST_PREFIX)) {
    if (pathname === MENU_HOST_PATH) return NextResponse.next();

    const url = req.nextUrl.clone();
    url.pathname = MENU_HOST_PATH;
    url.search = "";
    return NextResponse.rewrite(url);
  }

  if (pathname.startsWith(KIOSK_PATH) && !IS_DEV) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Next.js-ийн дотоод зам болон API-г хөндөхгүй. Ташуу зураас байхгүй тул
  // энэ мөр буруу escape болох эрсдэлгүй.
  matcher: ["/((?!_next/|api/).*)"],
};
