export type CarStat = {
    label: string
    value: number
}

export type CollectionCar = {
    id: string
    number: string
    name: string
    type: string
    description: string
    image: string
    color: string
    accent: string
    stats: CarStat[]
}

export const cars: CollectionCar[] = [
    {
        id: 'traveler',
        number: '01',
        name: 'El Viajero',
        type: 'Deportivo',
        description:
            'La velocidad y la precisión se encuentran en cada curva. El protagonista de nuestra aventura.',
        image: 'images/collection/traveler.png',
        color: 'Rojo señal',
        accent: '#e9533d',
        stats: [
            { label: 'Velocidad', value: 100 },
            { label: 'Agarre', value: 80 },
            { label: 'Resistencia', value: 65 },
            { label: 'Capacidad de carga', value: 40 },
        ],
    },
    {
        id: 'explorer',
        number: '02',
        name: 'La Exploradora',
        type: 'Todoterreno 4x4',
        description:
            'Preparada para descubrir nuevos caminos, superar terrenos difíciles y llegar donde otros no pueden.',
        image: 'images/collection/explorer.png',
        color: 'Amarillo faro',
        accent: '#f1c75b',
        stats: [
            { label: 'Velocidad', value: 65 },
            { label: 'Agarre', value: 95 },
            { label: 'Resistencia', value: 100 },
            { label: 'Capacidad de carga', value: 75 },
        ],
    },
    {
        id: 'messenger',
        number: '03',
        name: 'El Mensajero',
        type: 'Furgón de carga',
        description:
            'Un compañero confiable para transportar grandes historias y conectar nuevos destinos.',
        image: 'images/collection/messenger.png',
        color: 'Azul metálico',
        accent: '#4c8192',
        stats: [
            { label: 'Velocidad', value: 70 },
            { label: 'Agarre', value: 75 },
            { label: 'Resistencia', value: 85 },
            { label: 'Capacidad de carga', value: 100 },
        ],
    },
]