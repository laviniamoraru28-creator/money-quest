import QuietCorner from "@/components/QuietCorner";
import {quietCopy} from "@/content/quiet-corner";
import {learningMetadata} from "@/lib/seo/learning-metadata";
import {isSupportedLocale} from "@/i18n/config";
import {isSafeReturnPath} from "@/lib/safe-return-path";
import {notFound} from "next/navigation";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;if(!isSupportedLocale(locale))notFound();
 const copy=quietCopy[locale];
 const metadata=learningMetadata(copy.title,copy.intro,"/quiet-corner","quiet/ocean-video-poster-v1.webp",locale);
 return {...metadata,openGraph:{...metadata.openGraph,images:[{url:"/images/money-quest/quiet/ocean-video-poster-v1.webp",width:960,height:540}]}};
}
export default async function Page({params, searchParams}: {params: Promise<{locale: string}>; searchParams: Promise<{returnTo?: string}>}) {
  const {locale} = await params;
  if (!isSupportedLocale(locale)) notFound();
  const {returnTo} = await searchParams;
  return <QuietCorner locale={locale} returnTo={isSafeReturnPath(returnTo) ? returnTo : undefined}/>;
}
