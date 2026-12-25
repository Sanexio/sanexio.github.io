const maleAtlas = 'modelle/skelett/TA2-1038-M/lod0.glb';
const femaleAtlas = 'female:node:1066';

export function makeAtlasDetail({view}) {
  let atlas;
  return {
    available: true,
    addOverview(id, group) {
      if (id !== 'skelett') return;
      group.traverse(mesh => {
        if (mesh.isMesh && mesh.userData.id === maleAtlas) mesh.userData.atlasDetail = true;
      });
    },
    async loadFemale(id, parse) {
      if (id !== 'skelett' && id !== 'muskel') return null;
      const url = new URL('./netze/weiblich-' + id + '.glb', import.meta.url);
      const response = await fetch(url);
      if (!response.ok) throw Error('Atlasnetz fehlt: ' + id);
      const {scene} = await parse(await response.arrayBuffer(), url);
      if (id === 'skelett') scene.traverse(mesh => {
        if (mesh.isMesh && mesh.userData.id === femaleAtlas) mesh.userData.atlasDetail = true;
      });
      return scene;
    },
    setView(figure, id, layer) {
      atlas = undefined;
      if (figure && id === 'skelett') layer?.traverse(mesh => {
        if (mesh.userData.atlasDetail) atlas = mesh;
      });
    },
    update(_now, anatomyActive) {
      const available = anatomyActive && atlas?.visible && view.dataset.atlasDetail !== atlas.userData.id;
      if (available) view.dataset.atlasDetail = atlas.userData.id;
      if ((!anatomyActive || !atlas?.visible) && 'atlasDetail' in view.dataset) delete view.dataset.atlasDetail;
    },
  };
}
