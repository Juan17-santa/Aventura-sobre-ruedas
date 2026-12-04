import { Color, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import { finishes } from './configuration'
import type { Customization } from './configuration'

type Surface = 'body' | 'glass' | 'wheels' | 'trim'

export function createSurfaceMaterial(source: MeshStandardMaterial, surface: Surface, isUndertray: boolean) {
  const material = new MeshPhysicalMaterial()
  MeshStandardMaterial.prototype.copy.call(material, source)
  material.defines = { STANDARD: '', PHYSICAL: '' }

  const color = { value: new Color() }
  const colorAmount = { value: 0 }
  const tintAmount = { value: 0 }
  const finishAmount = { value: 0 }
  const roughness = { value: 0.22 }
  const metalness = { value: 0.14 }
  const hasPaint = surface !== 'wheels'
  material.clearcoat = hasPaint ? 1 : 0
  material.clearcoatRoughness = 0.21

  const masks = {
    body: 'paintPixels * (1.0 - rearLens) * (1.0 - grille)',
    glass: 'paintPixels',
    wheels: '(1.0 - paintPixels) * smoothstep(0.055, 0.24, gray)',
    trim: 'paintPixels * trimLip * (1.0 - grille)',
  }
  const recolor = hasPaint
    ? 'selectedColor * clamp(pow(gray / 0.16, 0.47), 0.24, 1.16)'
    : 'selectedColor * clamp(gray * 2.1, 0.13, 1.12)'
  const coat = { value: 0 }

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      selectedColor: color, colorAmount, tintAmount, finishAmount,
      selectedRoughness: roughness, selectedMetalness: metalness, selectedCoat: coat,
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n varying vec3 assetPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n assetPosition = position;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `
      #include <common>
      varying vec3 assetPosition;
      uniform vec3 selectedColor;
      uniform float colorAmount, tintAmount, finishAmount, selectedRoughness, selectedMetalness, selectedCoat;
    `).replace('#include <map_fragment>', `
      #include <map_fragment>
      float gray = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      float red = diffuseColor.r;
      float chroma = red - max(diffuseColor.g, diffuseColor.b);
      float paintPixels = smoothstep(0.15, 0.48, chroma / max(red, 0.018)) * smoothstep(0.010, 0.044, red);
      float x = abs(assetPosition.x);
      float y = assetPosition.y;
      float z = assetPosition.z;
      ${surface === 'body' || surface === 'trim' ? `
        // Red spill in the recessed front grille and rear diffuser is baked into
        // the atlas. Neutralize it there, leaving the adjacent bumper lips painted.
        float frontGrille = (1.0 - smoothstep(0.150, 0.198, x))
          * smoothstep(0.080, 0.101, y) * (1.0 - smoothstep(0.161, 0.181, y))
          * smoothstep(0.42, 0.67, z);
        float rearGrille = (1.0 - smoothstep(0.151, 0.211, x))
          * (1.0 - smoothstep(0.135, 0.175, y)) * (1.0 - smoothstep(-0.72, -0.50, z));
        float grille = max(frontGrille, rearGrille);
        float redSpill = smoothstep(0.0015, 0.011, chroma);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gray), colorAmount * grille * redSpill);
      ` : ''}
      ${surface === 'body' ? `
        // The rear lens relief is painted into the same atlas as the shell.
        float lensHeight = 0.323 - 0.023 * smoothstep(0.13, 0.22, x)
          + 0.029 * smoothstep(0.23, 0.34, x);
        float rearLens = (1.0 - smoothstep(0.013, 0.022, abs(y - lensHeight)))
          * (1.0 - smoothstep(0.332, 0.362, x)) * (1.0 - smoothstep(-0.812, -0.775, z));
      ` : ''}
      ${surface === 'trim' ? `
        // Preserve the dark undertray and grille, selecting only their painted lips.
        float trimLip = ${isUndertray
          ? 'max(smoothstep(0.325, 0.362, x), smoothstep(0.875, 0.929, abs(z)))'
          : 'smoothstep(0.151, 0.191, y)'};
      ` : ''}
      float surfaceMask = ${masks[surface]};
      vec3 recolored = ${recolor};
      ${hasPaint ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gray), colorAmount * sqrt(surfaceMask));' : ''}
      diffuseColor.rgb = mix(diffuseColor.rgb, recolored, colorAmount * surfaceMask);
      ${surface === 'glass' ? `
        float glassMask = (1.0 - paintPixels) * (1.0 - smoothstep(0.14, 0.38, gray));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.18, 0.28, 0.44), tintAmount * glassMask);
      ` : ''}
    `)

    if (hasPaint) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, clamp(selectedRoughness + (roughnessFactor - 0.5) * 0.18, 0.05, 1.0), finishAmount * surfaceMask);
        `)
        .replace('#include <metalnessmap_fragment>', `
          #include <metalnessmap_fragment>
          metalnessFactor = mix(metalnessFactor, selectedMetalness, finishAmount * surfaceMask);
        `)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat *= selectedCoat * surfaceMask;')
    }
  }
  material.customProgramCacheKey = () => `customizer-${surface}${isUndertray ? '-undertray' : ''}`

  return {
    material,
    update(config: Customization) {
      const selected = hasPaint ? config.paint : config.wheels
      if (selected) color.value.set(selected)
      colorAmount.value = Number(selected !== null)
      tintAmount.value = surface === 'glass' ? config.tint / 100 : 0
      const finish = hasPaint && config.finish ? finishes[config.finish] : null
      finishAmount.value = Number(Boolean(finish))
      roughness.value = finish?.roughness ?? 0.22
      metalness.value = finish?.metalness ?? 0.14
      coat.value = finish?.coat ?? 0
      return colorAmount.value > 0 || tintAmount.value > 0 || finishAmount.value > 0 ? material : source
    },
  }
}