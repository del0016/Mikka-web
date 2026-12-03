import casaModernaImage from 'figma:asset/c0f8cc69e450d7b1513ff7b665bc41d60b718d6b.png';
import apartamentoMinimalistaImage from 'figma:asset/d666bd5f4f92fc19e596afc2992ac83126fb55bc.png';
import oficinaCorporativaImage from 'figma:asset/db364b33e5264896c7c8f5bcee0eb63c573df498.png';
import hotelSuiteImage from 'figma:asset/bbea42b104683810913332bf2ce40d2e6a074f16.png';
import hotelLivingRoomImage from 'figma:asset/da17aec5868df9d48e9714f5e60c0df8d4476b69.png';
import hotelBedroomImage from 'figma:asset/ae0515a751272a2a102ce4edc9a9e22d23f3ef7d.png';
import hotelBedroom2Image from 'figma:asset/8e97a9b2fd09b0bb093d7234d582d6311476822e.png';
import hotelDiningRoomImage from 'figma:asset/a20c278c370931630acbbd284daa82a5be686064.png';
import hotelOfficeAreaImage from 'figma:asset/151e6f90c3e671d0b086546f200043f9deb35d6d.png';
import hotelWorkspaceImage from 'figma:asset/91bfe1002e4152c521b99f962a07e242ba25a08c.png';
import hotelDiningWorkspaceImage from 'figma:asset/ca4f0a923062d2c1772d33a2cacc69c348822359.png';
import hotelLivingViewImage from 'figma:asset/8cb733c0cb6702a114f533ac586027feb12caade.png';
import hotelElegantBedroomImage from 'figma:asset/db3565bf9fb89ecc902b23f59e7bdea085892b39.png';
import hotelLivingRoomNeutralImage from 'figma:asset/864521b983973a6e845731c16d520fee169daaf2.png';
import apartmentHallwayImage from 'figma:asset/291baa8a107cd81014cacddbf5992ef216b9d63d.png';
import apartmentBathroomImage from 'figma:asset/902dcf9085eaded3b671865524f1b6375a4f294a.png';
import apartmentBathroomsImage from 'figma:asset/e05941c0555a5e97330fa3c85c718e2c0d9d5861.png';
import apartmentCorridorImage from 'figma:asset/87644798bb1b5942cbe7b0bd9a41a1227f380c94.png';
import apartmentBeforeImage from 'figma:asset/d7f68738207b6f98d2b34eb8b4108f1f570446a1.png';
import apartmentBefore2Image from 'figma:asset/ad98ef4d22126a88b813cfa360e1f87b78c65482.png';
import apartmentBefore3Image from 'figma:asset/c494857062c6553a61a7ea66ec4c3e2d60ad0d88.png';
import apartmentBefore4Image from 'figma:asset/90cb8755020e6d4e4d42913ae79b6b273a120257.png';
import apartmentBefore5Image from 'figma:asset/8fa90c7f7052466a125d24136c0c9d08d0c1bf6c.png';
import officeBefore1Image from 'figma:asset/40bfa1aa3b8ca4b142cf430a0723eed7448e7509.png';
import officeBefore2Image from 'figma:asset/43d9e657e22c269f896c276e3ed71c73999ed0de.png';
import officeBefore3Image from 'figma:asset/f44275dd67bd3be72946d9e3eb25fcefba6ed378.png';
import officeBefore4Image from 'figma:asset/30b5dd63a3ceda3b4d8c2ac838fccf42e5723989.png';
import officeBefore5Image from 'figma:asset/28b222a788b7e6b61c61b27a378968642f6c169e.png';
import officeBefore6Image from 'figma:asset/36fd9f59f16eb7ee6fbcd5f54113953126ced7bd.png';
import officeBefore7Image from 'figma:asset/fd506e0d54695e9249c59205bf07810bcc4e44eb.png';
import officeBefore8Image from 'figma:asset/173044127d494e7ab389bbe9b62741e7fe99576b.png';
import officeBefore9Image from 'figma:asset/1e973dafb80fb9c6e98158d9ff799a357a3d257e.png';
import officeBefore10Image from 'figma:asset/433f5e422f832e7b16d98a39a0ba240caa715f66.png';

export const projectsData = [
  {
    id: 1,
    title: "Suites Marriot Ezeiza",
    description: "Transformación completa de una casa familiar con enfoque en espacios abiertos y luz natural.",
    image: casaModernaImage,
    video: "https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/public/video%20hero/marriot.mp4",
    category: "Residencial",
    year: "2023",
    location: "Buenos Aires, Argentina",
    duration: "1 mes",
    client: "Familia González",
    details: "El objetivo del proyecto era lograr un ambiente completamente distinto, cálido y acogedor para los huéspedes sin entrar en obra.\n\nComenzamos reemplazando la alfombra y pintando paredes y cielorrasos. También, replanteamos la iluminación y la ubicación de algunos tomacorrientes.\n\nEn cuanto al mobiliario, conservamos el existente el cual enviamos a retapizar, y realizamos un espacio de trabajo a medida.",
    features: [
      "Concepto de planta abierta",
      "Maximización de luz natural",
      "Cocina integral con isla central",
      "Sistemas de almacenamiento ocultos",
      "Materiales sostenibles",
      "Tecnología domótica integrada",
      "Terraza con jardín vertical",
      "Estudio/oficina en casa"
    ],
    afterImages: [
      hotelDiningRoomImage,
      hotelOfficeAreaImage,
      hotelWorkspaceImage,
      hotelDiningWorkspaceImage,
      hotelLivingRoomNeutralImage,
      hotelLivingViewImage,
      hotelElegantBedroomImage
    ],
    beforeImages: [
      hotelSuiteImage,
      hotelLivingRoomImage,
      hotelBedroomImage,
      hotelBedroom2Image
    ],
    // Legacy gallery property for backward compatibility
    gallery: [
      hotelSuiteImage,
      hotelLivingRoomImage,
      hotelBedroomImage,
      hotelBedroom2Image,
      hotelDiningRoomImage,
      hotelOfficeAreaImage,
      hotelWorkspaceImage,
      hotelDiningWorkspaceImage,
      hotelLivingViewImage,
      "https://images.unsplash.com/photo-1636004482498-7b96b604a2ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMHNwYSUyMHdlbGxuZXNzfGVufDF8fHx8MTc1ODA0NjkwN3ww&ixlib=rb-4.1.0&q=80&w=1080"
    ]
  },
  {
    id: 2,
    title: "Toilettes 'El Mangrullo'",
    description: "Diseño minimalista y funcional para un apartamento urbano de 70m² con maximización del espacio.",
    image: apartamentoMinimalistaImage,
    video: "https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/public/video%20hero/mangrullo.mp4",
    category: "Residencial",
    year: "2023",
    location: "Buenos Aires, Argentina",
    duration: "2 meses",
    client: "Estudio Creativo",
    details: "El objetivo era aportar a ambos espacios mayor calidez, elegancia y estilo moderno sin entrar en obra. Comenzamos cambiando los zócalos existentes por unos de granito, y colocando un revestimiento ranurado con moldura a mitad de pared, a excepción de los interiores de los boxs sanitarios donde se aplicó microcemento alisado.\n\nEn cuanto a la pintura, optamos por utilizar dos tonos de la paleta de colores de los grises. Por último, reemplazamos las griferías por otro diseño color negro, y colocamos espejos con luz led y nuevos artefactos lumínicos.",
    features: [
      "Optimización de espacios pequeños",
      "Paleta de colores neutros",
      "Muebles multifuncionales",
      "Almacenamiento integrado",
      "Iluminación LED personalizada",
      "Cocina integrada",
      "Materiales de alta calidad",
      "Diseño atemporal"
    ],
    afterImages: [
      apartamentoMinimalistaImage,
      apartmentHallwayImage,
      apartmentBathroomImage,
      apartmentBathroomsImage,
      apartmentCorridorImage
    ],
    beforeImages: [
      apartmentBeforeImage,
      apartmentBefore2Image,
      apartmentBefore3Image,
      apartmentBefore4Image,
      apartmentBefore5Image
    ],
    // Legacy gallery property for backward compatibility
    gallery: [
      "https://images.unsplash.com/photo-1705321963943-de94bb3f0dd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBsaXZpbmclMjByb29tJTIwaW50ZXJpb3IlMjBkZXNpZ258ZW58MXx8fHwxNzU4MDE3MjU1fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1745429523635-ad375f836bf2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwa2l0Y2hlbiUyMGludGVyaW9yJTIwZGVzaWdufGVufDF8fHx8MTc1ODA0NDE1MXww&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1668089677938-b52086753f77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBiZWRyb29tJTIwZGVzaWduJTIwbW9kZXJufGVufDF8fHx8MTc1ODA0NDE0OHww&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1658760046471-896cbc719c9d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBiYXRocm9vbSUyMGRlc2lnbiUyMGx1eHVyeXxlbnwxfHx8fDE3NTgwNDQxNTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
    ]
  },
  {
    id: 3,
    title: "Proyecto Güemes",
    description: "Espacio de trabajo moderno que combina productividad, bienestar y estética contemporánea.",
    image: officeBefore4Image,
    video: "https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/public/video%20hero/guemes.mp4",
    category: "Comercial",
    year: "2023",
    location: "Buenos Aires, Argentina",
    duration: "4 meses",
    client: "Tech Solutions SA",
    details: "El proyecto consistió en la reconversión de un piso de oficinas en un departamento, priorizando el confort, el bienestar y la calidez, en función de las necesidades de su nuevo usuario.\n\nEl ingreso se da a través de un pasillo que distribuye hacia los distintos ambientes. Uno de ellos es el living comedor, planteado como un espacio integrado. Para diferenciar ambas áreas, se resolvió el diseño del cielorraso con tratamientos distintos, permitiendo una sectorización clara sin perder continuidad. La paleta de colores se trabajó en tonos grises y negro, acompañados por diferentes texturas y materiales. El piso se resolvió con un porcelanato en tonos beige, aportando luminosidad al espacio.\n\nFrente al living comedor se ubica la habitación. En el acceso se incorporó un tabique divisorio a medida que aporta privacidad al área de descanso y, al mismo tiempo, integra un espacio para la televisión y estantes. El guardado se resolvió mediante un placard a medida para uso diario, con puertas de vidrio negro e iluminación interior.\n\nEn la cabecera de la cama se colocó un revestimiento varillado y se generó un desnivel en el cielorraso para incorporar iluminación indirecta. En este ambiente se mantuvo la misma paleta cromática del resto del departamento, mientras que el piso se resolvió con un porcelanato símil madera, reforzando la sensación de calidez.\n\nLa habitación cuenta con un baño completo con antebaño. Allí se diseñó un vanitory a medida y se ubicó la ducha, permitiendo independizar el sector de sanitarios. Para los revestimientos se utilizó el mismo modelo de porcelanato tanto en pisos como en paredes, diferenciando el del piso por su terminación antideslizante.",
    features: [
      "Espacios de trabajo flexibles",
      "Áreas de colaboración dinámicas",
      "Zonas de concentración silenciosas",
      "Integración de biofilia",
      "Tecnología inteligente",
      "Salas de reuniones equipadas",
      "Área de descanso y café",
      "Diseño ergonómico"
    ],

    beforeImages: [
      officeBefore1Image,
      officeBefore2Image,
      officeBefore3Image,
      officeBefore4Image,
      officeBefore5Image,
      officeBefore6Image,
      officeBefore7Image,
      officeBefore8Image,
      officeBefore9Image,
      officeBefore10Image
    ],
    // Legacy gallery property for backward compatibility
    gallery: [
      "https://images.unsplash.com/photo-1651602855717-9f79c72893cc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwaG9tZSUyMG9mZmljZSUyMGRlc2lnbnxlbnwxfHx8fDE3NTgwNDQxNTl8MA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1705321963943-de94bb3f0dd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBsaXZpbmclMjByb29tJTIwaW50ZXJpb3IlMjBkZXNpZ258ZW58MXx8fHwxNzU4MDE3MjU1fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1593136596203-7212b076f4d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBkaW5pbmclMjByb29tJTIwaW50ZXJpb3J8ZW58MXx8fHwxNzU3OTg1NDc5fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "https://images.unsplash.com/photo-1745429523635-ad375f836bf2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwa2l0Y2hlbiUyMGludGVyaW9yJTIwZGVzaWdufGVufDF8fHx8MTc1ODA0NDE1MXww&ixlib=rb-4.1.0&q=80&w=1080"
    ]
  }
];