import { logger } from "../../logger.js";
let color;
let height;
let bgcolor;
const width = "80%";
let checkedSetting = false;
/**
 * Wire the Speak As controls: track the speaker switch and rewrite the
 * outgoing chat message speaker from the selected token or actor.
 * @returns {void}
 */
export const readySpeakAs = function () {
  const btn = document.querySelector("#speakerSwitch");
  btn?.addEventListener("click", () => {
    //
    checkedSetting = document?.getElementById("speakerSwitch")?.checked;
  });
  Hooks.on("chatMessage", (_dialog, _$element, targets) => {
    let namelist = document.getElementById("namelist");
    //
    let checkedSpeakAS = document.getElementById("speakerSwitch")?.checked;
    if (!checkedSpeakAS) {
      logger.debug(`checkedSpeakAS is not checked`);
      return;
    }
    if (!namelist) {
      logger.warn(`namelist is not checked`);
      return;
    }
    switch (namelist.value) {
      case "userName": {
        targets.speaker.actor = null;
        targets.speaker.token = null;
        //
        targets.speaker.alias = null;
        break;
      }
      default: {
        let map = game.scenes?.find((scene) => scene.isView);
        if (map) {
          let tokenTarget = map.tokens.find((token) => {
            return (
              // token.name === namelist.options[namelist.selectedIndex].text ||
              // token.actor?.name === namelist.options[namelist.selectedIndex].text ||
              token.id === namelist.options[namelist.selectedIndex].value ||
              token.actor?.id === namelist.options[namelist.selectedIndex].value
            );
          });
          if (!tokenTarget) {
            logger.debug(`No target is been found`);
            // targets.speaker.token = "Speak As zzzz";
            let myactors = game.actors.filter((actor) => actor.permission >= 2);
            let actorTarget = myactors?.find((actor) => {
              return (
                actor?.name === namelist.options[namelist.selectedIndex].text ||
                actor?.id === namelist.options[namelist.selectedIndex].value
              );
            });
            if (actorTarget) {
              //targets.speaker.token = actorTarget.id;
              targets.speaker.actor = actorTarget.id;
            }
            targets.speaker.alias = namelist.options[namelist.selectedIndex].text;
          }
          if (tokenTarget) {
            targets.speaker.token = tokenTarget.id;
            targets.speaker.alias = namelist.options[namelist.selectedIndex].text;
          }
        } else {
          logger.debug(`No scene is viewed at this moment`);
        }
        break;
      }
    }
  });
  Hooks.on("renderActorDirectory", () => {
    document.getElementById("divnamelist")?.remove();
    document.querySelector("#chat-controls.flexrow")?.insertAdjacentHTML("beforebegin", updateSpeakerList());
    check();
    applyRollTypeStyling();
    const x = document.querySelectorAll("#namelist");
    if (!x.length) {
      return;
    }
    if (width) {
      //
      x[0].style.setProperty("width", width, "important");
    }
    if (color) {
      //
      x[0].style.setProperty("color", color, "important");
    }
    if (height) {
      //
      x[0].style.setProperty("height", height, "important");
    }
    if (bgcolor) {
      //
      x[0].style.setProperty("background", bgcolor, "important");
    }
  });
};
/**
 * Rebuild the Speak As selector inside the chat controls and copy the
 * roll-type select styling onto it.
 * @returns {void}
 */
export const renderSidebarTabSpeakAs = function () {
  // The chat controls host element; the Speak As selector is inserted before it.
  const chatControls = document.querySelector("div#chat-controls.flexrow");
  if (!chatControls) {
    return;
  }
  document.getElementById("divnamelist")?.remove();
  chatControls.insertAdjacentHTML("beforebegin", updateSpeakerList());
  applyRollTypeStyling();
  check();
  const x = document.querySelectorAll("#namelist");
  if (width) {
    //
    x[0].style.setProperty("width", width, "important");
  }
  if (color) {
    //
    x[0].style.setProperty("color", color, "important");
  }
  if (height) {
    //
    x[0].style.setProperty("height", height, "important");
  }
  if (bgcolor) {
    //
    x[0].style.setProperty("background", bgcolor, "important");
  }
  document.getElementById("namelist")?.setAttribute("title", "Speak As……");
  document.getElementById("speakerSwitch")?.setAttribute("title", "Disable Speak As…… if unchecked");
};
/**
 * Copy the roll-type select typography onto the Speak As selector so both
 * controls look consistent.
 * @returns {void}
 */
function applyRollTypeStyling() {
  const rollTypeSelect = document.querySelector(".roll-type-select");
  if (!rollTypeSelect) return;
  const computed = getComputedStyle(rollTypeSelect);
  color = computed.color;
  height = computed.height;
  bgcolor = computed.background;
}
function resortCharacter(activeActor, characterList, selectedCharacter) {
  let newCharacterList = [];
  for (let index = 0; index < characterList.length; index++) {
    let check = false;
    for (let index2 = 0; index2 < activeActor.length; index2++) {
      if (activeActor[index2] === characterList[index].name) {
        check = true;
        break;
      }
    }
    if (selectedCharacter === characterList[index].name) break;
    if (check) newCharacterList.unshift(characterList[index]);
    else newCharacterList.push(characterList[index]);
  }
  let uniq = [...new Set(newCharacterList)];
  return uniq;
}
function updateSpeakerList() {
  let myUser = game.users?.find((user) => user.id === game.userId);
  let myactors = game.actors?.filter((actor) => actor.permission >= 2);
  myactors = myactors.sort((a, b) => a.name.localeCompare(b.name));
  let selectedCharacter = myactors.find((actor) => actor.id === myUser.character?.id);
  const users = game.users.filter((user) => user.active);
  let playerNames = users.map((u) => u.character?.name);
  myactors = resortCharacter(playerNames, myactors, selectedCharacter?.name);
  const options = [];
  if (selectedCharacter) {
    options.push(
      `<option data-image="${selectedCharacter.img}" selected="selected" value="${selectedCharacter.id}">${selectedCharacter.name}</option>`,
    );
    options.push(
      `<option data-image="${myUser.avatar}" name="${myUser.name}" value="userName">${myUser.name}</option>`,
    );
  } else {
    options.push(
      `<option data-image="${myUser.avatar}" selected="selected" name="${myUser.name}" value="userName">${myUser.name}</option>`,
    );
  }
  myactors.forEach((a) => {
    options.push(`<option data-image="${a.img}"  value="${a.id}">${a.name}</option>`);
  });
  let addText = `
	<div style="flex: 0;" id="divnamelist">
		<input type="checkbox" id="speakerSwitch" name="speakerSwitch" checked>
		<select 
			class="actor-template" 
			id="namelist"
			name="namelist" 
			class="namelist"
			data-dtype="String" 
			is="ms-dropdown-chat-portrait"
			data-enable-auto-filter
			>
			<optgroup label="Speak As....">
			${options.join("")}
			</optgroup>
		</select>
    </div>
    `;
  /*
  let addText = `<div style="flex: 0;" id="divnamelist">
  <input type="checkbox" id="speakerSwitch" name="speakerSwitch" checked>
  <select name="namelist" id="namelist" class="namelist">
  <optgroup label="Speak As....">`;
  if (selectedCharacter) {
    addText += `<option value="${selectedCharacter.id}">${selectedCharacter.name}</option>`;
  }
  addText += `<option value="userName" name="XX">${myUser.name}</option>`;
  for (let index = 0; index < myactors.length; index++) {
    addText += `\n<option value="${myactors[index].id}">${myactors[index].name}</option>`;
  }
  addText += `\n</select></div>`;
  */
  return addText;
}
function check() {
  // let checkedSetting = game.settings.get(CONSTANTS.MODULE_ID, "speak-as-checked");
  let speaker = document.getElementById("speakerSwitch");
  if (speaker) {
    //
    speaker.checked = checkedSetting;
  }
}
