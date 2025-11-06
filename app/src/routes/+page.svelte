<script lang="ts">
	import { onMount } from 'svelte';
	import { SVG, type Element, G } from '@svgdotjs/svg.js';
	import { defineHex, Grid, rectangle, Direction, offsetToCube, line } from 'honeycomb-grid';
	import { emit, listen } from '@tauri-apps/api/event';
	import { cells } from '$lib/store';
	import { getInitials } from '$lib';

	const size = 20;
	const zoom = 34;
	const Hex = defineHex({ dimensions: zoom, origin: 'topLeft' });
	const grid = new Grid(Hex, rectangle({ width: size, height: size }));
	const draw = SVG();
	let hover: Element;

	const userId = '11';
	const user: User = {
		id: '1',
		firstname: 'Browns',
		lastname: 'James',
		email: 'brownsjames@gmail.com',
		color: '#0096ff'
	};

	let frames: { element: Element; podId: string }[] = [];
	let avatars: { element: G; id: string }[] = [];

	onMount(() => {
		draw.addTo('#grid').size(3499, 3021);

		grid.forEach((hex) => {
			const pod = draw.group();

			const corners: any[] = hex.corners.map((point) => `${point.x}, ${point.y}`);

			//const label = pod.text(`${hex.row}, ${hex.col}`).font({ size: 12 }).center(hex.x, hex.y);
			const polygon = pod.polygon(corners);
			polygon.fill('none').stroke({ width: 1, color: '#f5f5f5' });
		});

		document.addEventListener('click', ({ offsetX, offsetY }) => {
			const hex = grid.pointToHex({ x: offsetX, y: offsetY }, { allowOutside: false });

			if (hex) {
				const neighbor = grid.neighborOf([hex.q, hex.r, hex.s], Direction.E);

				const squareOutlineTraverser = [
					line({ start: [neighbor.q, neighbor.r, neighbor.s], direction: Direction.SW, length: 2 }),
					line({ direction: Direction.W, length: 1 }),
					line({ direction: Direction.NW, length: 1 }),
					line({ direction: Direction.NE, length: 1 }),
					line({ direction: Direction.E, length: 1 })
				];

				const collider = grid.traverse(squareOutlineTraverser).toArray();

				let hosts: string[] = [];

				collider.forEach((c) => {
					const host = $cells.find((cell) => cell.row == c.row && cell.column == c.col);

					if (host) {
						hosts.push(host.pod.id);
					}
				});

				function areAllValuesSame(arr: string[]): boolean {
					return arr.every((value, index, array) => value === array[0]);
				}

				if (hosts.length > 1 && !areAllValuesSame(hosts)) {
					return;
				}

				for (let index = 0; index < collider.length; index++) {
					const element = collider[index];

					const joiner = $cells.find(
						(cell) => cell.row == element.row && cell.column == element.col
					);

					if (joiner) {
						const cell: Cell = {
							id: userId,
							pod: joiner.pod,
							row: hex.row,
							column: hex.col,
							host: false,
							user: user
						};

						if (joiner.id == cell.id) {
							// emits the `click` event with the object payload
							return;
						} else {
							// emits the `click` event with the object payload
							emit('click', { error: false });
						}

						const re = $cells.find((c) => c.id == cell.id);

						if (re) {
							cells.update((c) => {
								return c.filter((cell) => cell.id != re.id);
							});
						}

						cells.update((ce) => {
							return [...ce, cell];
						});

						return;
					}
				}

				function generateRandomId(length: number): string {
					const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
					let randomId = '';
					for (let i = 0; i < length; i++) {
						const randomIndex = Math.floor(Math.random() * charset.length);
						randomId += charset[randomIndex];
					}
					return randomId;
				}

				const pod: Pod = {
					id: generateRandomId(8)
				};

				const cell: Cell = {
					id: userId,
					pod: pod,
					row: hex.row,
					column: hex.col,
					host: true,
					user: user
				};

				emit('click', { error: false });

				const re = $cells.find((c) => c.id == cell.id);

				if (re) {
					cells.update((c) => {
						return c.filter((cell) => cell.id != re.id);
					});
				}

				cells.update((ce) => {
					return [...ce, cell];
				});
			}
		});

		/* document.addEventListener("mouseover", ({ offsetX, offsetY }) => {
			const hex = grid.pointToHex({ x: offsetX, y: offsetY }, { allowOutside: false });

			if(hex) {
				console.log(hex);
				const label = draw.text(`${hex.row}, ${hex.col}`).font({ size: 12 }).center(hex.x, hex.y);
			}
		}) */

		cells.subscribe((c) => {
			const pods: Record<string, Cell[]> = {};

			c.forEach((cell) => {
				const { pod } = cell;

				if (!pods[pod.id]) {
					pods[pod.id] = [];
				}
				pods[pod.id].push(cell);
			});

			const pos = Object.entries(pods).map(([id, cells]) => ({
				id,
				cells
			}));

			pos.forEach((pod) => {
				const { cells, id } = pod;

				const room = grid.filter((g) => {
					for (let index = 0; index < cells.length; index++) {
						const cell = cells[index];

						if (cell.column == g.col && cell.row == g.row) {
							return true;
						}
					}
					return false;
				});

				const hexes = room.toArray();

				const frame = frames.find((f) => f.podId == id);
				const padding = {
					x: zoom * 0.9,
					y: zoom * 0.5
				};

				if (!frame) {
					const element = draw.rect(hexes[0].height, hexes[0].height).radius(25, 25).opacity(0.2);

					const host = cells.find((cell) => cell.host == true);

					if (host) {
						element.fill(host.user.color);
					} else {
						element.fill('#148FCF');
					}

					const frame: { element: Element; podId: string } = {
						podId: id,
						element: element
					};

					frame.element.size(room.pixelWidth + padding.x, room.pixelHeight + padding.y);
					frame.element.move(
						hexes[0].x - hexes[0].width / 2 - padding.x / 2,
						hexes[0].y - hexes[0].height / 2 - padding.y / 2
					);

					const ms = hexes.map((h) => ({ row: h.row, column: h.col }));

					function getFirstSelectedCell(items: { row: number; column: number }[]) {
						var lowestRowCell = items.reduce(function (acc, curr) {
							return curr.row < acc.row ? curr : acc;
						});

						return lowestRowCell;
					}

					function findCellWithLowestColumn(grid: { row: number; column: number }[]) {
						let cellWithLowestColumn: { row: number; column: number } = grid[0]; // Initialize with the first cell

						for (let i = 1; i < grid.length; i++) {
							if (grid[i].column < cellWithLowestColumn.column) {
								cellWithLowestColumn = grid[i];
							}
						}

						return cellWithLowestColumn;
					}
					var getXCell = getFirstSelectedCell(ms);
					var getYCell = findCellWithLowestColumn(ms);

					const row = grid
						.filter((h) => h.row == getXCell.row && h.col == getXCell.column)
						.toArray()[0];

					const column = grid
						.filter((h) => h.col == getYCell.column && h.row == getYCell.row)
						.toArray()[0];

					const NW = room.neighborOf([column.q, column.r], Direction.NW, {
						allowOutside: false
					});
					const SW = room.neighborOf([column.q, column.r], Direction.SW, {
						allowOutside: false
					});

					if (SW) {
						if (column.col == SW.col) {
							//frame.element.move(column.x - column.width - 12, row.y - 45);
							//frame.element.move(column.x - column.width - padding.x / 2, row.y - 45);
							/* frame.element.move(
								column.x - column.width - padding.y / 2,
								row.y - row.height / 2 - padding.y / 2
							); */
							frame.element.move(
								column.x - column.width - padding.x / 2,
								hexes[0].y - hexes[0].height / 2 - padding.y / 2
							);
						}
					} else if (NW) {
						console.log('NW');
						if (column.col == NW.col) {
							//frame.element.move(column.x - column.width - 12, row.y - 45);
							frame.element.move(
								column.x - column.width - padding.x / 2,
								hexes[0].y - hexes[0].height / 2 - padding.y / 2
							);
						} else {
							//frame.element.move(column.x - 46.5, row.y - 45);
							frame.element.move(
								column.x - column.width / 2 - padding.x / 2,
								row.y - row.height / 2 - padding.y / 2
							);
						}
					} else {
						//frame.element.move(column.x - 46.5, row.y - 45);
						frame.element.move(
							column.x - column.width / 2 - padding.x / 2,
							row.y - row.height / 2 - padding.y / 2
						);
					}

					frames = [...frames, frame];
				} else {
					frame.element.size(room.pixelWidth + padding.x, room.pixelHeight + padding.y);

					const ms = hexes.map((h) => ({ row: h.row, column: h.col }));

					function getFirstSelectedCell(items: { row: number; column: number }[]) {
						var lowestRowCell = items.reduce(function (acc, curr) {
							return curr.row < acc.row ? curr : acc;
						});

						return lowestRowCell;
					}

					function findCellWithLowestColumn(grid: { row: number; column: number }[]) {
						let cellWithLowestColumn: { row: number; column: number } = grid[0]; // Initialize with the first cell

						// Iterate through the grid to find the cell with the lowest column
						for (let i = 1; i < grid.length; i++) {
							if (grid[i].column < cellWithLowestColumn.column) {
								cellWithLowestColumn = grid[i];
							}
						}

						return cellWithLowestColumn;
					}
					var getXCell = getFirstSelectedCell(ms);
					var getYCell = findCellWithLowestColumn(ms);

					const row = grid
						.filter((h) => h.row == getXCell.row && h.col == getXCell.column)
						.toArray()[0];

					const column = grid
						.filter((h) => h.col == getYCell.column && h.row == getYCell.row)
						.toArray()[0];

					const NW = room.neighborOf([column.q, column.r], Direction.NW, {
						allowOutside: false
					});
					const SW = room.neighborOf([column.q, column.r], Direction.SW, {
						allowOutside: false
					});

					if (SW) {
						if (column.col == SW.col) {
							//frame.element.move(column.x - column.width - 12, row.y - 45);
							//frame.element.move(column.x - column.width - padding.x / 2, row.y - 45);
							/* frame.element.move(
								column.x - column.width - padding.y / 2,
								row.y - row.height / 2 - padding.y / 2
							); */
							frame.element.move(
								column.x - column.width - padding.x / 2,
								hexes[0].y - hexes[0].height / 2 - padding.y / 2
							);
						}
					} else if (NW) {
						console.log('NW');
						if (column.col == NW.col) {
							//frame.element.move(column.x - column.width - 12, row.y - 45);
							frame.element.move(
								column.x - column.width - padding.x / 2,
								hexes[0].y - hexes[0].height / 2 - padding.y / 2
							);
						} else {
							//frame.element.move(column.x - 46.5, row.y - 45);
							frame.element.move(
								column.x - column.width / 2 - padding.x / 2,
								row.y - row.height / 2 - padding.y / 2
							);
						}
					} else {
						//frame.element.move(column.x - 46.5, row.y - 45);
						frame.element.move(
							column.x - column.width / 2 - padding.x / 2,
							row.y - row.height / 2 - padding.y / 2
						);
					}
				}
			});

			c.forEach((cell) => {
				const cube = offsetToCube(Hex.settings, { col: cell.column, row: cell.row });

				const h = new Hex(cube);

				const hex = grid.pointToHex({ x: h.x, y: h.y }, { allowOutside: false });

				if (hex) {
					const alr = avatars.find((a) => a.id == cell.id);

					if (alr) {
						alr.element.remove();
					}

					const avatar: { element: G; id: string } = {
						id: cell.id,
						element: draw.group()
					};

					avatar.element.circle(50).center(hex.x, hex.y).fill(cell.user.color).opacity(1);

					/* avatar.element
						.circle(57)
						.center(hex.x, hex.y)
						.fill("none")
						.stroke({ width: 2, color: "#fff", opacity: 1 })
						.opacity(1); */

					/* let me = 0;	

					setInterval(() => {
						m.stroke({ width: me, color: cell.user.color, opacity: 0.2 })
					}, 200) */

					//
					//avatar.element.fill(cell.user.color).stroke({ width: 2 }).opacity(1);
					//avatar.element.center(hex.x, hex.y);

					avatar.element
						.text(getInitials(cell.user.firstname, cell.user.lastname))
						.font({
							size: 14,
							//weight: 'bold',
							anchor: 'middle',
							transform: 'uppercase'
						})
						.center(hex.x, hex.y)
						.fill('#fff');

					const av = avatars.filter((a) => a.id != cell.id);

					avatars = [...av, avatar];
				}
			});

			frames.forEach((frame) => {
				const id = frame.podId;

				const ce = c.filter((cc) => cc.pod.id == id);

				if (!ce.length) {
					frame.element.remove();
				}
			});
		});
	});
</script>

<div class="">
	<div id="svg-container">
		<div id="grid" />
		<div class="w-full absolute bottom-0 px-8 flex justify-center items-center pb-5">
			<div class="bg-gray-100 bg-opacity-90 py-2 px-5 rounded-full">
				<ul class="list-none flex space-x-3">
					<li>
						<button class="w-8 h-8 bg-gray-500 rounded-full flex justify-center items-center">
							<span class="material-symbols-rounded !text-base text-gray-100"> mic </span>
						</button>
					</li>

					<li>
						<button class="w-8 h-8 bg-gray-500 rounded-full flex justify-center items-center">
							<span class="material-symbols-rounded !text-base text-gray-100">my_location</span>
						</button>
					</li>

					<li>
						<button class="w-10 h-8 bg-red-500 rounded-full flex justify-center items-center">
							<span class="material-symbols-rounded !text-base text-gray-100">call_end</span>
						</button>
					</li>
				</ul>
			</div>
		</div>
	</div>
</div>

<style>
	#svg-container {
		/* background-color: #148ecf2a; */
		padding: 0px;
		width: 100vw; /* Set the width of the container */
		height: 100vh; /* Set the height of the container */
		overflow: auto; /* Allow overflow scrolling */
		/* border: 1px solid black; */ /* Optional: Add a border for visualization */
	}

	.material-symbols-rounded {
		font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 200, 'opsz' 40;
	}
</style>
