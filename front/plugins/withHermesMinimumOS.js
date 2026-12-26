const { withPodfile } = require('@expo/config-plugins');

const MARKER = 'hermes from-source builds often omit MinimumOSVersion';

const FIX = `
    # hermes from-source builds often omit MinimumOSVersion → ASC 90530
    hermes_min = (podfile_properties['ios.deploymentTarget'] || '16.4').to_s
    Dir.glob(File.join(installer.sandbox.root, '**', 'hermesvm.framework', 'Info.plist')).each do |plist|
      system('/usr/libexec/PlistBuddy', '-c', "Set :MinimumOSVersion #{hermes_min}", plist, out: File::NULL, err: File::NULL)
      unless $?.success?
        system('/usr/libexec/PlistBuddy', '-c', "Add :MinimumOSVersion string #{hermes_min}", plist, out: File::NULL, err: File::NULL)
      end
    end
`;

/** App Store Connect가 ITMS-90530으로 거절하지 않게 hermes 프레임워크에 최소 iOS 버전을 적는다. */
module.exports = function withHermesMinimumOS(config) {
  return withPodfile(config, (cfg) => {
    const { contents } = cfg.modResults;
    if (contents.includes(MARKER)) return cfg;
    const anchor =
      /(:ccache_enabled\s*=>\s*ccache_enabled\?\(podfile_properties\),\s*\n\s*\))\n/;
    if (!anchor.test(contents)) {
      console.warn('[withHermesMinimumOS] post_install anchor not found — skip');
      return cfg;
    }
    cfg.modResults.contents = contents.replace(anchor, `$1\n${FIX}\n`);
    return cfg;
  });
};
