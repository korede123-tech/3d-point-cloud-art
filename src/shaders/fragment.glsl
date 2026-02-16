uniform vec3 uColor;
uniform float uOpacity;

varying vec3 vColor;

void main() {
  // Create circular point with soft edges
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);
  
  if (dist > 0.5) {
    discard;
  }
  
  // Soft glow falloff
  float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
  alpha = pow(alpha, 2.0);
  
  // Combine base color with vertex color variation
  vec3 finalColor = uColor * vColor;
  
  // Add extra glow in the center
  float glow = 1.0 - dist * 2.0;
  glow = max(0.0, glow);
  finalColor += vec3(glow * 0.3);
  
  gl_FragColor = vec4(finalColor, alpha * uOpacity);
}
