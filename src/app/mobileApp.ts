type MobileAppDistribution = {
  qrImageSrc: string
  apkDownloadUrl: string
}

export const mobileApp: MobileAppDistribution = {
  qrImageSrc: `${import.meta.env.BASE_URL}images/mobile-qr.png`,
  apkDownloadUrl: 'https://github.com/Juan17-santa/Aventura-sobre-ruedas-Mobile/releases/latest/download/aventuras-sobre-ruedas.apk',
}