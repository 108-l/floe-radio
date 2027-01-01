// All sound effects are synthesized locally, after the first interaction.
export class RinkSound {
  enabled=true;
  unlock() {
    if(!this.enabled || !window.AudioContext) return;
    if(!this.ctx) {
      const a=this.ctx=new AudioContext();
      this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
      const data=this.noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      this.scrape=this.bed(1600); this.slide=this.bed(310);
    }
    if(this.ctx.state==='suspended') this.ctx.resume().catch(()=>{});
  }
  bed(hz) {
    const a=this.ctx,n=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();
    n.buffer=this.noise;n.loop=true;filter.type='bandpass';filter.frequency.value=hz;
    gain.gain.value=0;n.connect(filter).connect(gain).connect(a.destination);n.start();
    return gain.gain;
  }
  movement(speed=0,brush=0) {
    if(!this.ctx) return;
    const t=this.ctx.currentTime;
    this.slide.setTargetAtTime(this.enabled?speed*.017:0,t,.05);
    this.scrape.setTargetAtTime(this.enabled?brush*(.10+.07*Math.cos(t*42)):0,t,.03);
  }
  strike(power=.6) {
    if(!this.enabled || !this.ctx) return;
    const a=this.ctx,t=a.currentTime;
    for(const f of [338,774,1346,3130]) {
      const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;
      g.gain.setValueAtTime(.092*power,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19);
      o.connect(g).connect(a.destination);o.start();o.stop(t+.2);
    }
  }
}
