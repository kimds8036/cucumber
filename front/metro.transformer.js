const expoTransformer = require('@expo/metro-config/babel-transformer');

/** .md 파일을 문자열로 불러온다(앱 안의 이용 안내 화면). */
module.exports.transform = function transform(props) {
  if (!props.filename.endsWith('.md')) return expoTransformer.transform(props);
  const src = `module.exports = ${JSON.stringify(props.src)};`;
  return expoTransformer.transform({ ...props, src });
};
