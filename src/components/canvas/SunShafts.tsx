import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { BlendFunction, Effect, EffectAttribute } from 'postprocessing'
import {
  Color,
  HalfFloatType,
  MathUtils,
  Matrix4,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  Uniform,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Camera,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { SUN, SUN_WINDOW_GLSL } from '../../data/lighting'
import { useSceneStore } from '../../store/useSceneStore'

const DENSITY = 0.0022
/** Kabut ditipiskan saat kamera dekat agar layar dan warna perangkat tetap jernih. */
const FOCUSED_HAZE = 0.35

/** Kabut lembut, jadi cukup digambar pada sepertiga resolusi. */
const SCALE = 1 / 3

const MARCH_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

/** Menyusuri garis pandang dan menjumlahkan sinar matahari yang memantul di udara berdebu. */
const MARCH_FRAGMENT = /* glsl */ `
  uniform highp sampler2D uDepth;
  uniform mat4 uProjectionInverse;
  uniform mat4 uCameraWorld;
  uniform vec3 uEye;
  uniform float uTime;
  varying vec2 vUv;
  ${SUN_WINDOW_GLSL}

  float haze(vec3 p) {
    vec3 q = p * 0.9 + vec3(uTime * 0.05, -uTime * 0.03, uTime * 0.02);
    return 0.75 + 0.35 * sin(q.x * 1.7 + sin(q.y * 2.3 + q.z)) * sin(q.z * 1.9 + sin(q.x * 1.3 - q.y * 1.1));
  }

  void main() {
    float depth = texture2D(uDepth, vUv).r;
    vec4 view = uProjectionInverse * vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
    vec3 ray = (uCameraWorld * vec4(view.xyz / view.w, 1.0)).xyz - uEye;
    float range = min(length(ray), 13.0);
    ray = normalize(ray);
    float stepSize = range / float(STEPS);
    /* Titik awal diacak per piksel agar langkah besar tidak tampak bergaris. */
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float light = 0.0;
    for (int i = 0; i < STEPS; i++) {
      vec3 p = uEye + ray * (float(i) + jitter) * stepSize;
      light += sunWindow(p) * haze(p);
    }
    /* Debu memantulkan lebih banyak cahaya ke arah datangnya matahari. */
    float toSun = dot(ray, SUN_DIRECTION);
    float phase = 0.7 + 0.5 * toSun * toSun;
    gl_FragColor = vec4(vec3(light * stepSize * phase * ${DENSITY.toFixed(4)}), 1.0);
  }
`

/** Menghaluskan 3x3 texel kecil, sekaligus menghapus bintik dari titik awal acak. */
const FRAGMENT = /* glsl */ `
  uniform sampler2D uLight;
  uniform vec2 uTexel;
  uniform vec3 uColor;
  uniform float uHaze;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    float light = 0.0;
    for (int x = -1; x <= 1; x++) {
      for (int y = -1; y <= 1; y++) {
        light += texture2D(uLight, uv + vec2(x, y) * uTexel * 1.5).r;
      }
    }
    outputColor = vec4(inputColor.rgb + uColor * uHaze * light / 9.0, inputColor.a);
  }
`

class SunShaftsEffect extends Effect {
  view: Camera
  target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false })
  screen: Mesh<PlaneGeometry, ShaderMaterial>
  flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  constructor(camera: Camera, steps: number) {
    super('SunShaftsEffect', FRAGMENT, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([
        ['uLight', new Uniform(null)],
        ['uTexel', new Uniform(new Vector2())],
        ['uHaze', new Uniform(1)],
        ['uColor', new Uniform(new Color(SUN.color).multiplyScalar(SUN.intensity))],
      ]),
    })
    this.view = camera
    this.uniforms.get('uLight')!.value = this.target.texture
    this.screen = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: MARCH_VERTEX,
        fragmentShader: MARCH_FRAGMENT,
        defines: { STEPS: steps },
        uniforms: {
          uDepth: { value: null },
          uProjectionInverse: { value: new Matrix4() },
          uCameraWorld: { value: new Matrix4() },
          uEye: { value: new Vector3() },
          uTime: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
      }),
    )
    this.screen.frustumCulled = false
  }

  override setDepthTexture(depth: Texture) {
    this.screen.material.uniforms.uDepth.value = depth
  }

  override setSize(width: number, height: number) {
    this.target.setSize(Math.ceil(width * SCALE), Math.ceil(height * SCALE))
    this.uniforms.get('uTexel')!.value.set(1 / this.target.width, 1 / this.target.height)
  }

  override update(renderer: WebGLRenderer, _input: WebGLRenderTarget, delta = 0) {
    const { uProjectionInverse, uCameraWorld, uEye, uTime } = this.screen.material.uniforms
    uProjectionInverse.value.copy(this.view.projectionMatrixInverse)
    uCameraWorld.value.copy(this.view.matrixWorld)
    uEye.value.setFromMatrixPosition(this.view.matrixWorld)
    uTime.value += delta
    const haze = this.uniforms.get('uHaze')!
    const goal = useSceneStore.getState().activeNode === 'hero' ? 1 : FOCUSED_HAZE
    haze.value = MathUtils.damp(haze.value, goal, 3, delta)
    renderer.setRenderTarget(this.target)
    renderer.render(this.screen, this.flat)
  }

  override dispose() {
    super.dispose()
    this.target.dispose()
    this.screen.geometry.dispose()
    this.screen.material.dispose()
  }
}

export function SunShafts({ steps }: { steps: number }) {
  const camera = useThree((state) => state.camera)
  const effect = useMemo(() => new SunShaftsEffect(camera, steps), [camera, steps])
  useEffect(() => () => effect.dispose(), [effect])
  return <primitive object={effect} dispose={null} />
}
