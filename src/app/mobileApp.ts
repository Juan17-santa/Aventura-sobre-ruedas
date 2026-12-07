type MobileAppDistribution = {
  qrImageSrc: string
  apkDownloadUrl: string
}

export const mobileApp: MobileAppDistribution = {
  qrImageSrc: `${import.meta.env.BASE_URL}images/mobile-qr.png`,
  apkDownloadUrl: 'https://expo.dev/accounts/santica17s-team/projects/aventura-sobre-ruedas/builds/f68ed8d3-2758-4d84-a287-218e556ad447',
}